# Graphite for React Native

Native versions of the Graphite cards, for Expo apps. They use React Native views and styles only: no CSS, no web view.

- `graphite/theme.ts`: the Graphite tokens as values, and `useGraphite()` for the current light or dark colours.
- `graphite/kit.tsx`: card, row, tag, segmented control, button, system switch, bars, avatar.
- `graphite/*Card.tsx`: the cards. Each follows phone conventions: 44 pt targets, haptics, press and hold for money, swipe to delete, action sheets and bottom sheets for choices and detail.

Install: `npx expo install expo-haptics react-native-safe-area-context react-native-gesture-handler @expo/vector-icons`

Native so far: Approval, Runs, Memory, Permissions, Reminders. The rest run in an Expo DOM web view until they are ported; the Mobile tab says which.
