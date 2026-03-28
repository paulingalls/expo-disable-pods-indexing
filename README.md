# expo-disable-pods-indexing

Expo config plugin that disables Xcode's index-store for CocoaPods targets, saving ~8GB of DerivedData and dramatically speeding up Xcode project load times.

## Why

When Xcode builds a project, it generates index data (`COMPILER_INDEX_STORE_ENABLE=YES` by default) for every source file, including all CocoaPods dependencies. For a typical Expo project with React Native, this produces ~8GB of index data in DerivedData that you'll never use — you don't need code navigation or autocomplete inside third-party Pods.

This plugin injects a `post_install` hook into your Podfile that sets `COMPILER_INDEX_STORE_ENABLE=NO` on all Pod targets. Your own app code remains indexed normally.

## Install

```bash
npm install github:paulingalls/expo-disable-pods-indexing
```

Or with bun:

```bash
bun add github:paulingalls/expo-disable-pods-indexing
```

## Usage

Add the plugin to your `app.json` or `app.config.js`:

```json
{
  "expo": {
    "plugins": ["expo-disable-pods-indexing"]
  }
}
```

Then run prebuild to regenerate the Podfile:

```bash
npx expo prebuild --clean
```

## How it works

The plugin uses Expo's `withDangerousMod` to modify the generated Podfile, inserting a snippet inside the `post_install` block:

```ruby
installer.pods_project.targets.each do |target|
  target.build_configurations.each do |bc|
    bc.build_settings['COMPILER_INDEX_STORE_ENABLE'] = 'NO'
  end
end
```

The modification is idempotent — running prebuild multiple times won't duplicate the snippet.

## Requirements

- Expo SDK 50+

## License

MIT
