import { Box, Button, Container, Text } from "@aces/ui";

/**
 * Floating "Draft Mode" notice with an exit button.
 * Hooks: draft-mode-bar, draft-mode-bar-label.
 */
export const DraftModeBar = () => {
  return (
    <Box className="fixed bottom-5 left-1/2 z-[1100] -translate-x-1/2">
      <Container>
        <Box
          data-slot="draft-mode-bar"
          data-surface="alt"
          className="flex items-center py-3 pl-5"
        >
          <Text.Small data-slot="draft-mode-bar-label" className="pr-2">
            <strong>Draft Mode</strong>
          </Text.Small>
          {/* A full page load, not a client-side link: the route clears the
              Draft Mode cookie and the whole page must re-render without it. */}
          <Button component="a" href="/api/disable-draft">
            <Text.Small component="span">Exit Draft Mode</Text.Small>
          </Button>
        </Box>
      </Container>
    </Box>
  );
};
