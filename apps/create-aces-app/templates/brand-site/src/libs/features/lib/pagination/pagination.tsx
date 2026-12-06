"use client";

import acesConfig from "@aces/config";
import { useQueryParam } from "@aces/hooks";
import {
  PaginationProps as UiPaginationProps,
  Pagination as UiPagination,
  FlexBox,
} from "@aces/ui";

import { useEffect } from "react";

const JUSTIFY = {
  "flex-start": "justify-start",
  center: "justify-center",
  "flex-end": "justify-end",
};

interface PaginationProps extends Pick<UiPaginationProps, "tone" | "count"> {
  align?: "flex-start" | "center" | "flex-end";
  onChange?: () => void;
}

/** Query-param pagination. Hook: pagination-bar (wraps the @aces/ui Pagination). */
export const Pagination = ({
  align = "center",
  tone,
  count,
  onChange,
}: PaginationProps) => {
  const { getQueryParam, setQueryParam } = useQueryParam();

  const pageParam = getQueryParam(acesConfig.ui.paginationParam);
  const pageValue = pageParam ? parseInt(pageParam, 10) : 1;

  const handleOnChange = (event: React.ChangeEvent<unknown>, value: number) => {
    setQueryParam(acesConfig.ui.paginationParam, value.toString());
    if (onChange) {
      onChange();
    }
  };

  useEffect(() => {
    if (!pageParam) {
      setQueryParam(acesConfig.ui.paginationParam, "1");
    }
  }, []);

  return (
    <FlexBox
      data-slot="pagination-bar"
      className={`my-10 w-full ${JUSTIFY[align]}`}
    >
      <UiPagination
        tone={tone}
        count={count}
        page={pageValue}
        onChange={handleOnChange}
      />
    </FlexBox>
  );
};
