import { create } from 'zustand';

export type DialogButton = { text: string; style?: 'default' | 'cancel' | 'destructive'; onPress?: () => void };
export type DialogState = { title: string; message?: string; buttons: DialogButton[] } | null;

export const useDialogStore = create<{ dialog: DialogState }>(() => ({ dialog: null }));

/**
 * In-app replacement for Alert.alert. Same arguments, but it renders our own
 * glass dialog, so it looks right and also works on web (where Alert does nothing).
 */
export function showDialog(title: string, message?: string, buttons: DialogButton[] = [{ text: 'OK' }]) {
  useDialogStore.setState({ dialog: { title, message, buttons } });
}

export function closeDialog() {
  useDialogStore.setState({ dialog: null });
}
