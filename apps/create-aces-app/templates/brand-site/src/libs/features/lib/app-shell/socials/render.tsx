import { generateId } from "@aces/utils";
import { Box, Icon, Link } from "@aces/ui";

export interface SocialsProps {
  facebook?: string;
  xTwitter?: string;
  instagram?: string;
  linkedin?: string;
  youtube?: string;
}

/** Social links. Hooks: socials, links carry data-network. */
export const Socials = ({
  facebook,
  xTwitter,
  instagram,
  linkedin,
  youtube,
}: SocialsProps) => {
  return (
    <Box
      id={generateId("socials")}
      data-slot="socials"
      className="my-2 flex items-center gap-4 md:my-0"
    >
      {facebook && (
        <Link
          href={facebook}
          aria-label="Facebook"
          target="_blank"
          data-network="facebook"
        >
          <Icon icon="Facebook" size={30} aria-label="Facebook" role="img" />
        </Link>
      )}
      {xTwitter && (
        <Link
          href={xTwitter}
          aria-label=" Twitter"
          target="_blank"
          data-network="x"
        >
          <Icon icon="X" size={30} aria-label="X" role="img" />
        </Link>
      )}
      {instagram && (
        <Link
          href={instagram}
          aria-label="Instagram"
          target="_blank"
          data-network="instagram"
        >
          <Icon icon="Instagram" size={30} aria-label="Instagram" role="img" />
        </Link>
      )}
      {linkedin && (
        <Link
          href={linkedin}
          aria-label="Linkedin"
          target="_blank"
          data-network="linkedin"
        >
          <Icon icon="LinkedIn" size={30} aria-label="LinkedIn" role="img" />
        </Link>
      )}
      {youtube && (
        <Link
          href={youtube}
          aria-label="Youtube"
          target="_blank"
          data-network="youtube"
        >
          <Icon icon="YouTube" size={32} aria-label="YouTube" role="img" />
        </Link>
      )}
    </Box>
  );
};
