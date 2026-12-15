import React from "react";

interface ClassAreaProps {
    position?: React.CSSProperties["position"];
    padding?: React.CSSProperties["padding"];
    background?: React.CSSProperties["background"];
    color?: React.CSSProperties["color"];
    overflow?: React.CSSProperties["overflow"];
    children?: React.ReactNode;
}

interface HexagonProps {
    children?: React.ReactNode;
    width?: number;
    height?: number;
    borderWidth?: number;
    borderBackground?: string;
    innerBackground?: string;
    textColor?: string;
    textShadow?: string;
    onClick?: () => void;
}

interface HexGridProps{
    children?: React.ReactNode;
    gap?: string;
    maxWidth?: string;
} 

const HEX_CLIP = "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)";

// const LEFT_CHARACTER_CLIP = "polygon(0% 10%, 10% 0%, 90% 0%, 100% 10%, 100% 90%, 90% 100%, 10% 100%, 0% 90%)";

export function Hexagon({
    children, 
    width,
    height = 138,
    borderWidth = 3,
    borderBackground = "linear-gradient(180deg, #56d3f7 0%, #3aa0e0 55%, #2a6db8 100%)",
    innerBackground = "radial-gradient(circle at center, #144970 0%, #092238 65%, #051424 100%)",
    textColor = "#c8f4ff",
    textShadow = "0 0 12px rgba(86, 211, 247, 0.85), 0 0 24px rgba(86, 211, 247, 0.45)",
    onClick,
}: HexagonProps) {
    const outerStyle: React.CSSProperties = {
        width: width ? `${width}px`: "100%",
        aspectRatio: "120/100",
        padding: `${borderWidth}px`,
        boxSizing: "border-box",
        background: borderBackground,
        clipPath: LEFT_CHARACTER_CLIP,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
    };

    const innerStyle: React.CSSProperties = {
        width: "100%",
        height: "100%",
        padding: "0 18px",
        boxSizing: "border-box",
        background: innerBackground,
        clipPath: LEFT_CHARACTER_CLIP,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: textColor, 
        fontSize: "16px",
        fontWeight: 800,
        letterSpacing: "4px",
        textTransform: "uppercase",
        textShadow: textShadow,
        whiteSpace: "nowrap",
        userSelect: "none",
    };

    if(onClick){
        return (
            <button 
                type="button"
                onClick={onClick}
                style={{
                    ...outerStyle,
                    border: "none",
                    cursor: "pointer",
                }}
            >
                <div style={innerStyle}>{children}</div>
            </button>
        );
    }

    return (
        <div style={outerStyle}>
            <div style={innerStyle}>{children}</div>
        </div>
    );
}

export function CLASS_AREA({
    position = "relative",
    background = "radial-gradient(ellipse at center, #0c3a5e 0%, #04121f 100%)",
    color = "#cfefff",
    overflow = "hidden",
    children,
}: ClassAreaProps){
    const pageBackground: React.CSSProperties = {
        position,
        background,
        color,
        overflow,
        height: "100dvh",
    };

    return(
        <div style={pageBackground}>
            {children}
        </div>
    )
}

export function HexGrid({
    children, 
    gap = "24px 100px",
    maxWidth = "600px",
}: HexGridProps) {
    const gridStyle: React.CSSProperties = {
        display: "grid",
        gridTemplateColumns: "repeat(2, 1fr)",
        width: "fit-content",
        gap, maxWidth, 
        margin: "0 auto", 
        justifyItems: "center",
    };

    return <div style={gridStyle}>{children}</div>
}