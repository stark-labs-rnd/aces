export * from "./libs/i18n";
export * from "./libs/metadata";

// TEST: This is a test function to ensure the package is working correctly.
export const hello = (name: string = "ACES") => {
  return `👋 Hello from ${name}!`;
};
