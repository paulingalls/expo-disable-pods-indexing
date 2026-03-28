/**
 * Expo config plugin that disables Xcode index-store for CocoaPods targets.
 *
 * Saves ~8GB of DerivedData and dramatically speeds up Xcode project load.
 * The COMPILER_INDEX_STORE_ENABLE=NO setting tells the compiler to skip
 * generating index data for Pod source files — you don't need code navigation
 * or autocomplete inside third-party Pods.
 *
 * Usage in app.json:
 *   "plugins": ["expo-disable-pods-indexing"]
 *
 * Or from a local path:
 *   "plugins": ["../path/to/expo-disable-pods-indexing"]
 */
const { withDangerousMod } = require("expo/config-plugins");
const fs = require("fs");
const path = require("path");

const SNIPPET = `
    # [expo-disable-pods-indexing] Skip index-store for Pods
    installer.pods_project.targets.each do |target|
      target.build_configurations.each do |bc|
        bc.build_settings['COMPILER_INDEX_STORE_ENABLE'] = 'NO'
      end
    end`;

module.exports = function disablePodsIndexing(config) {
  return withDangerousMod(config, [
    "ios",
    (config) => {
      const podfile = path.join(
        config.modRequest.platformProjectRoot,
        "Podfile"
      );
      let contents = fs.readFileSync(podfile, "utf8");

      if (contents.includes("COMPILER_INDEX_STORE_ENABLE")) {
        return config;
      }

      // Insert before the last `end` of the post_install block.
      // The Expo-generated Podfile always ends with:
      //   post_install do |installer|
      //     ...
      //   end
      // end
      const postInstallEnd = contents.lastIndexOf("  end\nend");
      if (postInstallEnd !== -1) {
        contents =
          contents.slice(0, postInstallEnd) +
          SNIPPET +
          "\n" +
          contents.slice(postInstallEnd);
      }

      fs.writeFileSync(podfile, contents, "utf8");
      return config;
    },
  ]);
};
