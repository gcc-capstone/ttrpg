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

const HEX_CLIP = "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)";

// const LEFT_CHARACTER_CLIP = "polygon(0% 10%, 10% 0%, 90% 0%, 100% 10%, 100% 90%, 90% 100%, 10% 100%, 0% 90%)";

export function Hexagon({
    children, 
    width = 120,
    height = 138,
    borderWidth = 3,
    borderBackground = "linear-gradient(180deg, #56d3f7 0%, #3aa0e0 55%, #2a6db8 100%)",
    innerBackground = "radial-gradient(circle at center, #144970 0%, #092238 65%, #051424 100%)",
    textColor = "#c8f4ff",
    textShadow = "0 0 12px rgba(86, 211, 247, 0.85), 0 0 24px rgba(86, 211, 247, 0.45)",
    onClick,
}: HexagonProps) {
    const outerStyle: React.CSSProperties = {
        width: `${width}px`,
        height: `${height}px`,
        background: borderBackground,
        clipPath: HEX_CLIP,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
    };

    const innerStyle: React.CSSProperties = {
        width: `${width - borderWidth * 2}px`,
        height: `${height - borderWidth * 2}px`,
        background: innerBackground,
        clipPath: HEX_CLIP,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: textColor, 
        fontSize: "24px",
        fontWeight: 800,
        letterSpacing: "4px",
        textTransform: "uppercase",
        textShadow: textShadow,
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
                    padding: 0,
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
    padding = "40px 56px",
    background = "radial-gradient(ellipse at center, #0c3a5e 0%, #04121f 100%)",
    color = "#cfefff",
    overflow = "hidden",
    children,
}: ClassAreaProps){
    const pageBackground: React.CSSProperties = {
        position,
        padding,
        background,
        color,
        overflow,
    };

    return(
        <div style={pageBackground}>
            {children}
        </div>
    )
}