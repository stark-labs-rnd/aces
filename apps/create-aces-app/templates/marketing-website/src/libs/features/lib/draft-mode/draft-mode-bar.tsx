import { Box, Button, Container, Text } from "@aces/ui";

export const DraftModeBar = () => {
  return (
    <Box
      style={{
        position: "fixed",
        bottom: 20,
        left: "50%",
        transform: "translateX(-50%)",
      }}
    >
      <Container>
        <Box
          style={{
            alignItems: "center",
            backgroundColor: "grey.200",
            boxShadow: "0 4px 8px rgba(0, 0, 0, 0.25)",
            borderRadius: "0.25rem",
            display: "flex",
            paddingY: 3,
            paddingLeft: 5,
          }}
        >
          <Text.Small
            style={{
              borderRight: "1px solid",
              borderColor: "grey.400",
              paddingRight: 2,
            }}
          >
            <strong>Draft Mode</strong>
          </Text.Small>
          {/* A full page load, not a client-side link: the route clears the
              Draft Mode cookie and the whole page must re-render without it. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- needs a full page load */}
          <a href="/api/disable-draft">
            <Button>
              <Text.Small>Exit Draft Mode</Text.Small>
            </Button>
          </a>
        </Box>
      </Container>
    </Box>
  );
};
