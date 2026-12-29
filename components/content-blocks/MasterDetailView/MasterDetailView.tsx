"use client";

import { graphql, useFragment, FragmentType } from "@/gql/public-schema";
import { BaseContentBlockProps } from "@/components/shapes";
import { damAssetToImage } from "@/helpers/assets";
import MasterDetailViewWidget from "@rubin-epo/epo-widget-lib/MasterDetailView";

const Fragment = graphql(`
  fragment MasterDetailViewBlock on contentBlocks_masterDetailView_BlockType {
    views {
      ... on views_view_BlockType {
        id
        tabLabel
        viewTitle
        image {
          url {
            __typename
            directUrlPreview
            directUrlOriginal
          }
          width
          height
          metadata: additional {
            AltTextEN
            AltTextES
          }
        }
      }
    }
  }
`);

interface Props extends BaseContentBlockProps {
  data: FragmentType<typeof Fragment>;
}

export default function MasterDetailView({ data, site }: Props) {
  const { views } = useFragment(Fragment, data);

  const slides = views
    .flatMap((view) => {
      const asset = view?.image?.[0];

      if (asset) {
        const image = damAssetToImage(site, asset);

        if (!view?.tabLabel || !image?.src) return [];

        return {
          imageSrc: image.src,
          alt: image.alt ?? undefined,
          label: view.tabLabel,
          header: view.viewTitle ?? undefined,
        };
      }

      return null;
    })
    .filter((item) => !!item);

  if (!slides.length) return null;

  return (
    <div>
      <MasterDetailViewWidget slides={slides} navLabel="Menu" />
    </div>
  );
}

MasterDetailView.displayName = "ContentBlock.MasterDetailView";
