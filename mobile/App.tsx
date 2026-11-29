import { StatusBar } from "expo-status-bar";
import * as WebBrowser from "expo-web-browser";
import { StudyPlannerApp } from "./src/StudyPlannerApp";

WebBrowser.maybeCompleteAuthSession();

export default function App() {
  return (
    <>
      <StudyPlannerApp />
      <StatusBar style="light" />
    </>
  );
}
