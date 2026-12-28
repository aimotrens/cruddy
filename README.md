# Cruddy

Cruddy (a diminutive of CRUD: Create, Read, Update, Delete) is a lightweight web file manager that allows you to browse, upload, download, copy, move, and delete files and directories. It is written in Go and Vue.js.

Cruddy is designed to easily present and manage files and directories in a web interface without requiring built-in authentication or authorization. Authentication is intentionally out of scope and should be configured upstream (e.g., in a reverse proxy or Kubernetes Ingress).

## Features

* Browse directories with breadcrumb navigation
* Download files
* Upload files (multi-file selection and drag & drop)
* Create directories
* Move files and directories to sibling or parent folders
* Copy files to sibling or parent folders
* Delete files and directories
* Multiple color themes
* Single binary containing both the web server and the embedded frontend

## Configuration

Cruddy can be configured using environment variables:

| Variable | Default | Description |
| --- | --- | --- |
| `CRUDDY_ROOT_DIR` | `./data` | Root directory served by Cruddy |
| `CRUDDY_PORT` | `4231` | Port the HTTP server listens on |
| `CRUDDY_API_BASE` | `/api` | Base path for the REST API |
| `GIN_MODE` | `release` | Gin framework mode (`debug`, `release`, `test`) |

## Build

Predefined build jobs are defined in `impulsar.yml`. You can build the project with:

```bash
impulsar build
```

If you want to run the Go backend directly with `go run .`, first build and copy the frontend into the backend's static directory:

```bash
impulsar build-frontend copy
```

Then start Cruddy from the `backend` directory:

```bash
go run .
```

### Docker

You can also build and run Cruddy using the provided `Dockerfile`:

```bash
docker build -t cruddy .
docker run -p 4231:4231 -v /path/to/files:/srv cruddy
```

## API Endpoints

All endpoints are served under `CRUDDY_API_BASE` (default: `/api`):

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/list?path=<dir>` | List contents of a directory |
| `GET` | `/download?path=<file>` | Download a file |
| `POST` | `/upload?path=<file>` | Upload a file (`multipart/form-data`, field `file`) |
| `POST` | `/mkdir?path=<dir>` | Create a directory |
| `POST` | `/move?path=<src>&target=<dst>` | Move a file or directory |
| `POST` | `/copy?path=<src>&target=<dst>` | Copy a file |
| `POST` | `/delete?path=<item>` | Delete a file or directory |

## Limitations & Not Yet Implemented

* Renaming files and directories via the UI
* Copying directories (only single files are supported)
* Choosing arbitrary target directories outside sibling and parent folders in move/copy dialogs
* Backend path validation (`getFullpathChecked` in `backend/app/api/api.go`) currently returns an empty path for targets that do not exist yet, which affects `upload`, `mkdir`, `move`, and `copy`

## Screenshot

![Screenshot](.github/screenshot.png)
