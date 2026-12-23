<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>
Run and deploy your AI Studio app
This contains everything you need to run your app locally.
View your app in AI Studio: https://ai.studio/apps/c8e5b645-e145-4efd-b107-4023b459c90c
Run Locally
Prerequisites:  Android Studio

Open Android Studio
Select Open and choose the directory containing this project
Allow Android Studio to fix any incompatibilities as it imports the project.
Create a file named `.env` in the project directory and set `GEMINI\_API\_KEY` in that file to your Gemini API key (see `.env.example` for an example)
Remove this line from the app's `build.gradle.kts` file: `signingConfig = signingConfigs.getByName("debugConfig")`
Run the app on an emulator or physical device
If you have already published your app in AI Studio, please request upload key reset in Google Play Console.
