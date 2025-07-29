export const ACESConfig = {
  designSystem: {
    palette: {
      primary: "#007BE8",
      secondary: "#E94718",
      tertiary: {
        grayblue: "#EAEEF3",
        yellow: "#FFD627",
      },
    },
  },
  ui: {
    stickyHeader: true,
  },
  features: {
    pageBuilders: [
      {
        contentTypeId: "page",
        fieldId: "pageBody",
        dir: "./libs/features/lib/page-builders/page-body",
      },
    ],
  },
};
