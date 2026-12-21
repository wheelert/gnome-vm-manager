import { describe, it } from "node:test";
import assert from "node:assert";
import {
    isValidLibvirtUri,
    mergeLibvirtUris,
    localQemuPidPath,
} from "../src/libvirtUri.js";

describe("libvirt URIs", () => {
    it("accepts local and remote libvirt URIs", () => {
        for (const uri of [
            "qemu:///system",
            "qemu:///session",
            "qemu+ssh://user@host/system",
            "qemu+libssh2://user@host:2222/system",
            "lxc:///system",
        ])
            assert.equal(isValidLibvirtUri(uri), true);
    });

    it("rejects empty and non-URI text", () => {
        for (const uri of ["", "   ", "qemu", "not a uri", "qemu://bad uri"])
            assert.equal(isValidLibvirtUri(uri), false);
    });

    it("keeps builtins first and does not duplicate a saved URI", () => {
        assert.deepEqual(
            mergeLibvirtUris(["qemu+ssh://user@host/system", "qemu:///system"], "qemu+ssh://user@host/system"),
            ["qemu:///system", "qemu:///session", "qemu+ssh://user@host/system"],
        );
    });

    it("only maps local qemu URIs to a pid file", () => {
        assert.equal(localQemuPidPath("qemu:///system", "web"), "/run/libvirt/qemu/web.pid");
        assert.equal(
            localQemuPidPath("qemu:///session", "web", "/run/user/1000"),
            "/run/user/1000/libvirt/qemu/web.pid",
        );
        assert.equal(localQemuPidPath("qemu+ssh://user@host/system", "web"), null);
    });
});
