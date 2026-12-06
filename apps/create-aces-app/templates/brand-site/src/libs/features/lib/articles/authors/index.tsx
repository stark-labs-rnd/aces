import { CfImageProps } from "@aces/types";
import { Avatar, FlexBox, H5, Text } from "@aces/ui";

export interface AuthorBlockProps {
  name: string;
  profileImage?: CfImageProps;
  role?: string;
  description?: string;
  /** Max width of the description (px number or any CSS length). */
  maxWidth?: number | string;
  showAvatar?: boolean;
  showDescription?: boolean;
  className?: string;
}

export const AuthorBlock = ({
  profileImage,
  name,
  role,
  description,
  maxWidth = 480,
  showAvatar = true,
  showDescription = false,
  className,
}: AuthorBlockProps) => {
  const avatarSize = 100;

  return (
    <FlexBox
      data-slot="author"
      className={["flex-col items-center", className].filter(Boolean).join(" ")}
    >
      {showAvatar && (
        <>
          {profileImage ? (
            <Avatar
              image={profileImage.image.url}
              size={avatarSize}
              alt={profileImage.altText}
            />
          ) : (
            <Avatar size={avatarSize} />
          )}
        </>
      )}
      <H5 data-slot="author-name" className="mb-2 mt-4 text-[18px]">
        {name}
      </H5>
      {role && (
        <Text.Subtitle
          data-slot="author-role"
          align="center"
          className="text-muted"
        >
          {role}
        </Text.Subtitle>
      )}
      {showDescription && description && (
        <Text
          data-slot="author-description"
          align="center"
          className="mt-4"
          style={{ maxWidth }}
        >
          {description}
        </Text>
      )}
    </FlexBox>
  );
};
