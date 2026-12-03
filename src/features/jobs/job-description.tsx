import { parseJobDescription } from "@/features/jobs/description";

/** Offer description blocks for a Panel & Piksel `.prose` container (bullet lists as `.list-square`). */
export function JobDescription({ description }: { description: string }) {
  return (
    <div data-job-description>
      {parseJobDescription(description).map((block, index) => {
        if (block.type === "heading") return <h3 key={index}>{block.text}</h3>;
        if (block.type === "paragraph") return <p key={index}>{block.text}</p>;
        const List = block.ordered ? "ol" : "ul";
        return (
          <List key={index} className={block.ordered ? undefined : "list-square"}>
            {block.items.map((item, itemIndex) => (
              <li key={itemIndex}>{item}</li>
            ))}
          </List>
        );
      })}
    </div>
  );
}
