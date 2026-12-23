# Parking Helper 倒車小幫手

Phone web app: reversing practice, plus people and vehicle warnings from a phone in the rear window. Works offline after the first visit.

**An aid only.** It does not recognise walls, posts or kerbs, and can miss children. Silence never means the way is clear.

## Put it on GitHub Pages
1. Create a public repository named `Parking_Helper`.
2. Unzip, then upload everything inside the folder, including the `vendor` and `model` folders.
3. Settings > Pages > Deploy from a branch > `main` / root.
4. On the phone, open `https://YOUR-NAME.github.io/Parking_Helper/` in Chrome on Wi-Fi. Wait for "Saved. Works without Internet."
5. Chrome menu > Add to Home screen.

After changing any file, raise `PH_VERSION` in `files.js`.

Detector: TensorFlow.js and COCO-SSD (Apache License 2.0).
