import Config from "@/Config";

const ApiDefinition = {
  List: (path: string) => "list?path=" + path,
  Download: (path: string) => "download?path=" + path,
  Delete: (path: string) => "delete?path=" + path,
  Upload: (path: string) => "upload?path=" + encodeURIComponent(path),
  Mkdir: (path: string) => "mkdir?path=" + encodeURIComponent(path),
  Move: (path: string, target: string) =>
    "move?path=" +
    encodeURIComponent(path) +
    "&target=" +
    encodeURIComponent(target),
  Copy: (path: string, target: string) =>
    "copy?path=" +
    encodeURIComponent(path) +
    "&target=" +
    encodeURIComponent(target),

  GetFullUrl: (action: string) => Config.Api.Combine(action),
};

export default ApiDefinition;
