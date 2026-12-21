import Clutter from "gi://Clutter";

/**
 * Actor button-press signals still exist on GNOME 51, but the shell itself
 * opens panel menus with Clutter.ClickGesture "recognize". GNOME 51.2 does
 * not have "gesture-begin"; connecting that signal throws and the extension
 * stays in ERROR. Try the signals this shell actually has, then fall back.
 */
function connectClick(gesture, callback) {
    for (const signal of ["recognize", "gesture-begin"]) {
        try {
            gesture.connect(signal, () => callback());
            return;
        } catch (_e) {
            // This shell's ClickGesture does not emit that signal.
        }
    }
    throw new Error("ClickGesture has no recognize or gesture-begin signal");
}

export function connectPrimaryPress(actor, callback) {
    if (!Clutter.ClickGesture) {
        const signalId = actor.connect("button-press-event", (_actor, event) => {
            if (event.get_button() !== Clutter.BUTTON_PRIMARY)
                return Clutter.EVENT_PROPAGATE;
            return callback() ?? Clutter.EVENT_PROPAGATE;
        });
        return { disconnectFrom: (target) => target.disconnect(signalId) };
    }

    const gesture = new Clutter.ClickGesture();
    gesture.set_required_button?.(Clutter.BUTTON_PRIMARY);
    gesture.set_recognize_on_press?.(true);
    connectClick(gesture, callback);
    actor.add_action(gesture);
    return gesture;
}

export function disconnectPrimaryPress(actor, pressHandler) {
    if (!pressHandler)
        return;
    if (pressHandler.disconnectFrom)
        pressHandler.disconnectFrom(actor);
    else
        actor?.remove_action(pressHandler);
}
