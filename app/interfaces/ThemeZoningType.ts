interface QueryLayer {
  title: string;
  featureTitleColumn: string;
  url: string;
  geom: string;
}

interface Zoning {
  themeColor?: string;
  termsUrl?: string;
  byLawUrl?: string;
  contactUsEmail?: string;
  queryLayers?: QueryLayer[];
}

export type ThemeZoningType = Zoning; 