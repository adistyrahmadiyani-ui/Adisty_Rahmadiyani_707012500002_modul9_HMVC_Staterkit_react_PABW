import type { SVGAttributes } from 'react';

export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <svg
            {...props}
            viewBox="0 0 48 48"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="Logo Agrilink berbentuk daun"
        >
            <path
                d="M39.4 7.2C25.2 7.4 12.7 11 8.3 20.2C4.8 27.5 9.1 35.2 16.3 36.2C25.5 37.5 35.5 27.4 39.4 7.2Z"
                fill="currentColor"
            />
            <path
                d="M9.1 41C15.6 30 23.4 21.3 34.6 13.1"
                stroke="var(--leaf-logo-vein, #f8f6e8)"
                strokeLinecap="round"
                strokeWidth="2.8"
            />
            <path
                d="M19.2 28.7L13.6 25.7M25.1 22.7L23.8 16.9M18.1 30L23.9 31.7"
                stroke="var(--leaf-logo-vein, #f8f6e8)"
                strokeLinecap="round"
                strokeWidth="2"
            />
        </svg>
    );
}
