export interface CfSystemId {
  sys: {
    id: string;
  };
}

export type CfTypeName = {
  __typename: string;
};

export interface CfFetchById {
  id: string;
  preview: boolean;
  lang: string;
}

export interface CfBaseComponent extends CfTypeName {
  id: string;
  internalTitle: string;
  lang: string;
  preview: boolean;
  sys?: {
    id: string;
  };
}

export interface WithMock {
  mock?: boolean;
  mockData?: React.ReactElement;
}

export interface Nested {
  nested?: boolean;
}

export type CfLocale = {
  locale: string;
  label: string;
};
