import React from "react";

import { FlexBox, Icon, Link } from "@aces/ui";

interface SocialShareToolbarProps {
  url: string;
  text?: string;
  hideFacebook?: boolean;
  hideXTwitter?: boolean;
  hideLinkedin?: boolean;
}

const SHARE_LINK = "size-12 justify-center";

/** Share links. Looks: skin [data-slot="social-share-link"] (round outlined buttons). */
export const SocialShareToolbar = ({
  url,
  text = "",
  hideFacebook = false,
  hideXTwitter = false,
  hideLinkedin = false,
}: SocialShareToolbarProps) => {
  const encodedUrl = encodeURIComponent(url);
  const encodedText = encodeURIComponent(text);

  const shareLinks = {
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    twitter: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedText}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
  };

  if (hideFacebook && hideXTwitter && hideLinkedin) return null;

  return (
    <FlexBox
      data-slot="social-share"
      className="flex-row items-start gap-3 lg:flex-col"
    >
      {!hideFacebook && (
        <Link
          href={shareLinks.facebook}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on Facebook"
          data-slot="social-share-link"
          data-network="facebook"
          className={SHARE_LINK}
        >
          <Icon icon="Facebook" />
        </Link>
      )}
      {!hideXTwitter && (
        <Link
          href={shareLinks.twitter}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on X"
          data-slot="social-share-link"
          data-network="x"
          className={SHARE_LINK}
        >
          <Icon icon="X" size={24} />
        </Link>
      )}
      {!hideLinkedin && (
        <Link
          href={shareLinks.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on LinkedIn"
          data-slot="social-share-link"
          data-network="linkedin"
          className={SHARE_LINK}
        >
          <Icon icon="LinkedIn" />
        </Link>
      )}
    </FlexBox>
  );
};
