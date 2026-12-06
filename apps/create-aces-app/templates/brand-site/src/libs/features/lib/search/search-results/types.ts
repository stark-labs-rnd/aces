export interface SearchResultsProps {
  title: string;
  slug: string;
  excerpt?: string;
  keywords?: string[];
  __typename: string;
  /** Page results: used to build nested and specialty-page paths. */
  parentPage?: { slug: string; specialtyPage?: string } | null;
  specialtyPage?: string | null;
}
