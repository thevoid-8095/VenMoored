Keep the extracted folder, because the extension runs from it.

**Updating:** 


# Installing VenMoored

## Download files
1. [Download the zip](https://github.com/thevoid-8095/VenMoored/archive/refs/heads/main.zip).

2. Extract it:
   - **Windows:** right-click > **Extract All**
   - **Mac:** double-click the zip
   - **Linux:** right-click > **Extract Here**, or run `unzip FILENAME.zip`
   
3. Keep the folder. It should contain `manifest.json`.

## Chrome, Edge, Brave, Opera, Vivaldi
1. Open your extensions page:
   - Chrome: `chrome://extensions`
   - Edge: `edge://extensions`
   - Brave: `brave://extensions`
   - Opera: `opera://extensions`
   - Vivaldi: `vivaldi://extensions`
2. Turn on **Developer mode**.
3. Click **Load unpacked** and pick the extracted folder.
4. Refresh Mooted.

## Napture (0.29.0 or newer)
1. Download the zip, but don't extract it.
2. Open Napture's **Settings > Extensions**.
3. Choose **Install from .zip file** and pick the zip.
4. Refresh Mooted.

## Firefox and LibreWolf
1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on**.
3. Pick `manifest.json` in the extracted folder.
4. Refresh Mooted.

The add-on is removed when the browser restarts, we will soon add the extension to Firefox's extension library.

## Safari
1. Install **Xcode** from the App Store and open it once.
2. Open **Terminal** and run this, then drag the extracted folder onto the window and press Enter:

       xcrun safari-web-extension-converter 

3. In the Xcode project that opens, press **Run** (the play button).
4. In Safari, open **Settings > Advanced** and turn on **Show features for web developers**.
5. Turn on **Allow unsigned extensions** (in **Settings > Developer**, or the **Develop** menu on older versions).
6. In **Settings > Extensions**, enable VenMoored and allow it on mooted.app.
7. Refresh Mooted.

Safari may turn off unsigned extensions when you quit it.

## Device support
This extension is built mainly for desktop use. May cause instability on phones.

## After installing
Click the VenMoored icon on Mooted or press **Alt + Shift + V** (**Option + Shift + V** on Mac).

## Updating VenMoored
Updates aren't automatic with these install methods. Export your current settings in Mooted, then follow the same installation steps to have the latest version. [Click here for all versions and changes](https://github.com/thevoid-8095/VenMoored/releases).

### Chrome, Edge, Brave, Opera, Vivaldi
1. Extract the new zip.
2. Copy its files into your current VenMoored folder and choose **Replace**.
3. On the extensions page, click the **reload** arrow on VenMoored.
4. Refresh Mooted.

### Napture
1. Go to **Settings > Extensions > Install from .zip file**.
2. Pick the new zip. It should replace the old version and keep your data.
3. Refresh Mooted.

### Firefox and LibreWolf
1. Replace the files in your folder.
2. Open `about:debugging#/runtime/this-firefox`.
3. Click **Reload** on VenMoored. If it isn't listed, load `manifest.json` again.
4. Refresh Mooted.

### Safari
1. Replace the files in the same folder.
2. Open the Xcode project and press **Run** again. If new files were added, run the converter command again.
3. Refresh Mooted.

If your settings are missing after updating, use **Import settings**.