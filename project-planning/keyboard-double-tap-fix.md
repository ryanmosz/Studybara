## FIX LOG: Keyboard Double-Tap Issue ✅ (T105)

After extensive debugging, the root cause was confirmed: **iOS turns the first tap on any element that sits above the keyboard into a *blur* event for the currently-focused `TextInput`.**  That blur hides the keyboard, the UI shifts, and the actual press event never reaches the button, forcing a second tap.

### Final Solution (implemented in `PhotoPreview.tsx`)
1. **Removed the separate paper-plane `Pressable` button.**  The dedicated button was the element that lost the first tap.
2. **Let the system keyboard's own "Send" key fire the action.**  • Set `returnKeyType="send"` so iOS renders the blue Send key.  • Hooked `onSubmitEditing={handleSend}` to dispatch the send logic.
3. **Kept the field focused during submit.**  Added `blurOnSubmit={false}`; this stops iOS from blurring the input first, so no touch is stolen.
4. **Immediate overlay dismissal.**  `handleSend` now flips a local `isClosing` flag before calling `onConfirm`, causing `PhotoPreview` to return `null` on the next render.  The overlay and keyboard vanish in the same frame, giving a single-tap experience.
5. **Removed manual `Keyboard.dismiss()`.**  The overlay unmount automatically removes the `TextInput`, which dismisses the keyboard without race conditions.

### Result
• One tap on the keyboard Send key sends the photo, hides the keyboard, removes the preview, and shows the camera + "Sending to ..." toast—all in a single, fluid transition.

**Important Note for Future Work**
If a visible icon button is re-introduced, it must either:
1. Call `onSubmitEditing` programmatically *while the input is still focused*, or
2. Wrap the input/button in a `ScrollView` with `keyboardShouldPersistTaps="always"` to keep the first tap.

Do **not** add a standalone `Pressable` above a focused `TextInput` without one of these guards, or the double-tap bug will return.
