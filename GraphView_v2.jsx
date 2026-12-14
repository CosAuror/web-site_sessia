import React, { useMemo } from "react";
import ForceGraph2D from "react-force-graph-2d";

export default function GraphViewV2({ graphData, onNodeSelect }) {
  const coloredData = useMemo(() => {
    const palette = {
      Category: "#4f46e5",
      Product: "#0ea5e9",
      Brand: "#10b981",
      Supplier: "#f59e0b",
    };
    const nodes = (graphData?.nodes || []).map((n) => ({
      ...n,
      color: n.color || palette[n.group] || "#64748b",
    }));
    return { nodes, links: graphData?.links || [] };
  }, [graphData]);

  return (
    <div style={{ width: "100%", height: "520px" }}>
      <ForceGraph2D
        graphData={coloredData}
        nodeLabel={(node) => `${node.label || node.id} (${node.group || "Node"})`}
        linkDirectionalArrowLength={4}
        linkDirectionalArrowRelPos={1}
        onNodeClick={(node) => onNodeSelect && onNodeSelect(node)}
      />
    </div>
  );
}
