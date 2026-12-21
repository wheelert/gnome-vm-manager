export const DEFAULT_LIBVIRT_URI = "qemu:///system";
export const BUILTIN_LIBVIRT_URIS = ["qemu:///system", "qemu:///session"];

const URI_RE = /^[A-Za-z][A-Za-z0-9+.-]*:\/\/\S+$/;

export function isValidLibvirtUri(uri) {
    return typeof uri === "string" && URI_RE.test(uri.trim());
}

export function normalizeLibvirtUri(uri) {
    return String(uri ?? "").trim();
}

export function mergeLibvirtUris(saved = [], extra = null) {
    const out = [];
    for (const uri of [...BUILTIN_LIBVIRT_URIS, ...saved, extra]) {
        const normalized = normalizeLibvirtUri(uri);
        if (!isValidLibvirtUri(normalized) || out.includes(normalized))
            continue;
        out.push(normalized);
    }
    return out;
}

/**
 * Local QEMU pid files only exist for the two local URIs.
 * Remote URIs (qemu+ssh://, qemu+tls://, ...) have no local pid to read.
 */
export function localQemuPidPath(uri, vmName, runtimeDir = null) {
    if (!vmName || vmName.includes("/"))
        return null;
    if (uri === "qemu:///system")
        return `/run/libvirt/qemu/${vmName}.pid`;
    if (uri === "qemu:///session" && runtimeDir)
        return `${runtimeDir}/libvirt/qemu/${vmName}.pid`;
    return null;
}
