import { type DocRenderer, textFileLoader } from "@cyntler/react-doc-viewer";
import React, { type AnchorHTMLAttributes } from "react";
import MarkdownImage from "components/MarkdownImage";
import MarkdownLink from "components/MarkdownLink";
import ReactMarkdown from "react-markdown";

// MarkdownImage checks every src itself, so ipfs: refs reach it unchanged.
const keepImageUri = (src: string) => src;

const ViewerLink = ({
  node: _node,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & { node?: unknown }) => (
  <MarkdownLink className="text-base" {...props} />
);

/**
 * MarkdownRenderer component to render markdown files using Tailwind CSS instead of styled-components.
 */
const MarkdownRenderer: DocRenderer = ({ mainState: { currentDocument } }) => {
  if (!currentDocument) return null;
  const markdown =
    typeof currentDocument.fileData === "string"
      ? currentDocument.fileData
      : "";

  return (
    <div id="md-renderer" className="p-4">
      <ReactMarkdown
        className="bg-white"
        transformLinkUri={null}
        transformImageUri={keepImageUri}
        components={{
          a: ViewerLink,
          img: MarkdownImage,
          code: ({ node, ...props }) => (
            <code className="text-secondary" {...props} />
          ),
        }}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  );
};

MarkdownRenderer.fileTypes = ["md", "markdown", "text/markdown", "text/plain"];
MarkdownRenderer.weight = 1;
MarkdownRenderer.fileLoader = textFileLoader;

export default MarkdownRenderer;
