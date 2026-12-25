//! libsql-backed database commands.
//!
//! The Rust shell owns the database — a **device-local file**, which is what a
//! standalone install runs on (ADRs 2026-08-08 and 2026-08-09), or an
//! **online-only remote** connection to a server primary once the learner
//! attaches one (ADR 2026-07-23) — and the WebView reaches it through these
//! commands.
//!
//! The local file stopped being a development shortcut when mobile became an
//! app in its own right: it is the first-run default on iOS and Android, and
//! the remote connection is the upgrade a learner chooses when a second
//! device appears.
//!
//! The wire encoding
//! (blobs as `{"$blob": base64}`, everything else as JSON primitives) is
//! documented in `mobile/src/provider.ts` and mirrored by the test stub in
//! `tests/helpers/tauri-invoke-stub.ts`; the three must stay in sync.

use base64::engine::general_purpose::STANDARD as BASE64;
use base64::Engine as _;
use serde::Serialize;
use serde_json::{json, Map, Value as Json};
use std::sync::atomic::{AtomicU64, Ordering};
use tauri::{AppHandle, Manager, State};
use tokio::sync::Mutex;

#[derive(Default)]
pub struct DbState {
    open: Mutex<Option<OpenDatabase>>,
    /// Monotonic connection generation incremented on every open/close before
    /// any network probe so a slow superseded `db_open` can never overwrite a
    /// newer handle.
    generation: AtomicU64,
}

impl DbState {
    fn claim_generation(&self) -> u64 {
        self.generation.fetch_add(1, Ordering::SeqCst) + 1
    }

    async fn install_if_current(
        &self,
        expected: u64,
        next: OpenDatabase,
    ) -> Result<String, String> {
        let mut guard = self.open.lock().await;
        if self.generation.load(Ordering::SeqCst) != expected {
            return Err("database open superseded by a newer connection".to_string());
        }
        let location = next.location.clone();
        *guard = Some(next);
        Ok(location)
    }

    async fn close(&self) {
        self.generation.fetch_add(1, Ordering::SeqCst);
        *self.open.lock().await = None;
    }
}

struct OpenDatabase {
    /// Kept alive so the remote/local client outlives `connection`.
    #[allow(dead_code)]
    database: libsql::Database,
    connection: libsql::Connection,
    /// True when the connection is online-only against a remote primary.
    remote: bool,
    /// Local file path, or `remote:<url>` — what `db_describe` reports.
    location: String,
}

#[derive(Debug, PartialEq)]
enum DatabaseMode {
    Local,
    Remote { url: String, auth_token: String },
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ExecuteResult {
    changes: u64,
    last_insert_rowid: i64,
}

fn err(error: impl std::fmt::Display) -> String {
    error.to_string()
}

async fn configure_connection(connection: &libsql::Connection, remote: bool) -> Result<(), String> {
    // Remote libsql/Hrana primaries reject many local PRAGMAs with
    // "unsupported statement" — skip configuration there (ADR 2026-07-23).
    if remote {
        // Marker for on-device verification: remote path skips PRAGMAs entirely.
        return Ok(());
    }

    connection
        .execute_batch("PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;")
        .await
        .map_err(err)?;
    connection
        .execute_batch("PRAGMA journal_mode = WAL;")
        .await
        .map_err(err)?;

    Ok(())
}

fn database_mode(
    sync_url: Option<String>,
    auth_token: Option<String>,
) -> Result<DatabaseMode, String> {
    let url = sync_url
        .map(|value| value.trim().to_owned())
        .filter(|value| !value.is_empty());
    let token = auth_token
        .map(|value| value.trim().to_owned())
        .filter(|value| !value.is_empty());

    match (url, token) {
        (None, None) => Ok(DatabaseMode::Local),
        (Some(url), Some(auth_token)) => Ok(DatabaseMode::Remote { url, auth_token }),
        _ => Err("database URL and auth token must be provided together".to_string()),
    }
}

fn to_libsql(value: &Json, index: usize) -> Result<libsql::Value, String> {
    match value {
        Json::Null => Ok(libsql::Value::Null),
        Json::String(text) => Ok(libsql::Value::Text(text.clone())),
        Json::Number(number) => {
            if let Some(integer) = number.as_i64() {
                Ok(libsql::Value::Integer(integer))
            } else if let Some(real) = number.as_f64() {
                Ok(libsql::Value::Real(real))
            } else {
                Err(format!("parameter {}: unsupported number", index + 1))
            }
        }
        Json::Object(map) => match map.get("$blob").and_then(Json::as_str) {
            Some(encoded) => BASE64.decode(encoded).map(libsql::Value::Blob).map_err(err),
            None => Err(format!(
                "parameter {}: objects cannot be bound to SQLite",
                index + 1
            )),
        },
        Json::Bool(_) | Json::Array(_) => Err(format!(
            "parameter {}: cannot bind this value to SQLite",
            index + 1
        )),
    }
}

fn to_json(value: libsql::Value) -> Json {
    match value {
        libsql::Value::Null => Json::Null,
        libsql::Value::Integer(integer) => json!(integer),
        libsql::Value::Real(real) => json!(real),
        libsql::Value::Text(text) => json!(text),
        libsql::Value::Blob(bytes) => json!({ "$blob": BASE64.encode(bytes) }),
    }
}

fn convert_params(params: &[Json]) -> Result<Vec<libsql::Value>, String> {
    params
        .iter()
        .enumerate()
        .map(|(index, value)| to_libsql(value, index))
        .collect()
}

/// Open (or reopen) the database.
///
/// With both `sync_url` and `auth_token` present this opens an **online-only
/// remote** connection to the server primary (ADR 2026-07-23). Without
/// credentials it opens the device-local file every standalone install starts
/// on (ADRs 2026-08-08 and 2026-08-09). The WebView provisions the schema
/// either way — see `src/kernel/db/provision.ts`.
#[tauri::command]
pub async fn db_open(
    app: AppHandle,
    state: State<'_, DbState>,
    sync_url: Option<String>,
    auth_token: Option<String>,
) -> Result<String, String> {
    let expected = state.claim_generation();
    let dir = app.path().app_data_dir().map_err(err)?;
    std::fs::create_dir_all(&dir).map_err(err)?;
    let (location, database, remote) = match database_mode(sync_url, auth_token)? {
        DatabaseMode::Remote { url, auth_token } => {
            // libsql remote HTTP expects an https:// (or http://) base; keep
            // libsql:// as-is for display but normalize the wire URL.
            let wire_url = if url.starts_with("libsql://") {
                format!("https://{}", url.trim_start_matches("libsql://"))
            } else {
                url.clone()
            };
            // Mobile: use packaged WebPKI roots. On Android the native CA store
            // is empty to the Rust TLS stack (default connector fails with "no
            // valid native root CA certificates"); on iOS the trust store sits
            // behind Security.framework, which rustls does not read either.
            // Packaging the roots keeps both platforms deterministic.
            let builder = libsql::Builder::new_remote(wire_url.clone(), auth_token);
            #[cfg(mobile)]
            let builder = builder.connector(
                hyper_rustls::HttpsConnectorBuilder::new()
                    .with_webpki_roots()
                    .https_or_http()
                    .enable_http1()
                    .build(),
            );
            let database = builder.build().await.map_err(err)?;
            // Connectivity check before handing the connection to the app.
            let probe = database.connect().map_err(err)?;
            probe
                .query("SELECT 1", ())
                .await
                .map_err(|e| {
                    format!(
                        "cannot reach server database (online required) at {wire_url}: {e}"
                    )
                })?;
            (format!("remote:{url}"), database, true)
        }
        DatabaseMode::Local => {
            let path = dir.join("zam-local.db");
            let database = libsql::Builder::new_local(path.clone())
                .build()
                .await
                .map_err(err)?;
            (path.to_string_lossy().into_owned(), database, false)
        }
    };
    let connection = database.connect().map_err(err)?;
    configure_connection(&connection, remote).await?;

    state
        .install_if_current(
            expected,
            OpenDatabase {
                database,
                connection,
                remote,
                location,
            },
        )
        .await
}

/// What the app is actually connected to.
///
/// The learner-facing difference is not cosmetic: on a device-local library
/// there is no upstream, so the app must not offer to synchronize or claim it
/// is in sync — `db_sync` rightly refuses there. Settings also shows the file
/// size, because on a local library that number is the learner's whole
/// history and the thing a backup has to cover.
#[tauri::command]
pub async fn db_describe(state: State<'_, DbState>) -> Result<Json, String> {
    let guard = state.open.lock().await;
    let Some(open) = guard.as_ref() else {
        return Ok(json!({ "mode": "closed" }));
    };

    if open.remote {
        return Ok(json!({
            "mode": "remote",
            "location": open.location.trim_start_matches("remote:"),
        }));
    }

    // Size is best-effort: a freshly created database may not be on disk yet,
    // and a missing file is not worth failing a settings screen over.
    let size = std::fs::metadata(&open.location)
        .map(|meta| meta.len())
        .unwrap_or(0);
    Ok(json!({
        "mode": "local",
        "location": open.location,
        "sizeBytes": size,
    }))
}

#[tauri::command]
pub async fn db_query(
    state: State<'_, DbState>,
    sql: String,
    params: Vec<Json>,
) -> Result<Vec<Map<String, Json>>, String> {
    let values = convert_params(&params)?;
    let guard = state.open.lock().await;
    let open = guard.as_ref().ok_or("database is not open")?;

    let mut rows = open
        .connection
        .query(&sql, libsql::params_from_iter(values))
        .await
        .map_err(err)?;
    let column_count = rows.column_count();
    let names: Vec<String> = (0..column_count)
        .map(|i| rows.column_name(i).unwrap_or_default().to_string())
        .collect();

    let mut result = Vec::new();
    while let Some(row) = rows.next().await.map_err(err)? {
        let mut object = Map::new();
        for i in 0..column_count {
            let value = row.get_value(i).map_err(err)?;
            object.insert(names[i as usize].clone(), to_json(value));
        }
        result.push(object);
    }
    Ok(result)
}

#[tauri::command]
pub async fn db_execute(
    state: State<'_, DbState>,
    sql: String,
    params: Vec<Json>,
) -> Result<ExecuteResult, String> {
    let values = convert_params(&params)?;
    let guard = state.open.lock().await;
    let open = guard.as_ref().ok_or("database is not open")?;

    let changes = open
        .connection
        .execute(&sql, libsql::params_from_iter(values))
        .await
        .map_err(err)?;
    Ok(ExecuteResult {
        changes,
        last_insert_rowid: open.connection.last_insert_rowid(),
    })
}

#[tauri::command]
pub async fn db_execute_batch(state: State<'_, DbState>, sql: String) -> Result<(), String> {
    let guard = state.open.lock().await;
    let open = guard.as_ref().ok_or("database is not open")?;
    open.connection.execute_batch(&sql).await.map_err(err)?;
    Ok(())
}

/// Connectivity check for online-only remotes (no local replica to push/pull).
///
/// Kept as `db_sync` so the TypeScript `Database.sync()` contract stays stable;
/// on remote mode this only verifies the primary is reachable.
#[tauri::command]
pub async fn db_sync(state: State<'_, DbState>) -> Result<(), String> {
    let guard = state.open.lock().await;
    let open = guard.as_ref().ok_or("database is not open")?;
    if !open.remote {
        return Err("database is local-only; nothing to sync".to_string());
    }
    open.connection
        .query("SELECT 1", ())
        .await
        .map_err(|e| format!("server database unreachable: {e}"))?;
    Ok(())
}

#[tauri::command]
pub async fn db_close(state: State<'_, DbState>) -> Result<(), String> {
    state.close().await;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::{configure_connection, database_mode, DatabaseMode, DbState, OpenDatabase};

    #[test]
    fn accepts_local_mode_when_both_sync_fields_are_absent() {
        assert_eq!(database_mode(None, None).unwrap(), DatabaseMode::Local);
    }

    #[test]
    fn trims_and_accepts_complete_remote_credentials() {
        assert_eq!(
            database_mode(
                Some("  libsql://example.turso.io  ".to_string()),
                Some("  secret  ".to_string()),
            )
            .unwrap(),
            DatabaseMode::Remote {
                url: "libsql://example.turso.io".to_string(),
                auth_token: "secret".to_string(),
            },
        );
    }

    #[test]
    fn rejects_partial_remote_credentials() {
        assert!(database_mode(Some("libsql://example".to_string()), None).is_err());
        assert!(database_mode(None, Some("secret".to_string())).is_err());
        assert!(database_mode(Some("  ".to_string()), Some("secret".to_string())).is_err());
    }

    #[test]
    fn configures_required_connection_pragmas_on_local() {
        tauri::async_runtime::block_on(async {
            let database = libsql::Builder::new_local(":memory:")
                .build()
                .await
                .unwrap();
            let connection = database.connect().unwrap();

            configure_connection(&connection, false).await.unwrap();

            let mut foreign_keys = connection.query("PRAGMA foreign_keys", ()).await.unwrap();
            let foreign_keys = foreign_keys.next().await.unwrap().unwrap();
            assert_eq!(foreign_keys.get::<i64>(0).unwrap(), 1);

            let mut busy_timeout = connection.query("PRAGMA busy_timeout", ()).await.unwrap();
            let busy_timeout = busy_timeout.next().await.unwrap().unwrap();
            assert_eq!(busy_timeout.get::<i64>(0).unwrap(), 5000);
        });
    }

    #[test]
    fn skips_pragmas_for_remote_connections() {
        tauri::async_runtime::block_on(async {
            let database = libsql::Builder::new_local(":memory:")
                .build()
                .await
                .unwrap();
            let connection = database.connect().unwrap();

            // Must not error; remote Hrana rejects these PRAGMAs.
            configure_connection(&connection, true).await.unwrap();
        });
    }

    #[test]
    fn rejects_superseded_open_so_older_probe_never_replaces_newer_connection() {
        tauri::async_runtime::block_on(async {
            let state = DbState::default();
            let gen_a = state.claim_generation();
            let gen_b = state.claim_generation();

            let db_a = libsql::Builder::new_local(":memory:")
                .build()
                .await
                .unwrap();
            let conn_a = db_a.connect().unwrap();
            let db_b = libsql::Builder::new_local(":memory:")
                .build()
                .await
                .unwrap();
            let conn_b = db_b.connect().unwrap();

            let installed = state
                .install_if_current(
                    gen_b,
                    OpenDatabase {
                        database: db_b,
                        connection: conn_b,
                        remote: true,
                        location: "remote:libsql://b.turso.io".to_string(),
                    },
                )
                .await
                .unwrap();
            assert_eq!(installed, "remote:libsql://b.turso.io");

            let rejected = state
                .install_if_current(
                    gen_a,
                    OpenDatabase {
                        database: db_a,
                        connection: conn_a,
                        remote: true,
                        location: "remote:libsql://a.turso.io".to_string(),
                    },
                )
                .await;
            assert!(rejected.is_err());

            let guard = state.open.lock().await;
            assert_eq!(
                guard.as_ref().map(|open| open.location.as_str()),
                Some("remote:libsql://b.turso.io")
            );
        });
    }

    #[test]
    fn rejects_open_superseded_by_close() {
        tauri::async_runtime::block_on(async {
            let state = DbState::default();
            let gen_a = state.claim_generation();
            state.close().await;

            let db_a = libsql::Builder::new_local(":memory:")
                .build()
                .await
                .unwrap();
            let conn_a = db_a.connect().unwrap();
            let rejected = state
                .install_if_current(
                    gen_a,
                    OpenDatabase {
                        database: db_a,
                        connection: conn_a,
                        remote: false,
                        location: "local".to_string(),
                    },
                )
                .await;
            assert!(rejected.is_err());
            assert!(state.open.lock().await.is_none());
        });
    }
}
