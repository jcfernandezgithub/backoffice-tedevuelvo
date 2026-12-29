import type { Config } from "tailwindcss";

export default {
	darkMode: ["class"],
	content: [
		"./pages/**/*.{ts,tsx}",
		"./components/**/*.{ts,tsx}",
		"./app/**/*.{ts,tsx}",
		"./src/**/*.{ts,tsx}",
	],
	prefix: "",
	theme: {
		container: {
			center: true,
			padding: '2rem',
			screens: {
				'2xl': '1400px'
			}
		},
		extend: {
			colors: {
				'cc-star': 'hsl(var(--cc-star))',
				'priority-high': 'hsl(var(--priority-high))',
				'priority-medium': 'hsl(var(--priority-medium))',
				'priority-low': 'hsl(var(--priority-low))',
				'inbox-recent': 'hsl(var(--inbox-recent) / <alpha-value>)',
				'inbox-pending': 'hsl(var(--inbox-pending) / <alpha-value>)',
				'inbox-attention': 'hsl(var(--inbox-attention) / <alpha-value>)',
				'inbox-critical': 'hsl(var(--inbox-critical) / <alpha-value>)',
				'inbox-on-color': 'hsl(var(--inbox-on-color) / <alpha-value>)',
				callcenter: {
					DEFAULT: 'hsl(var(--callcenter))',
					border: 'hsl(var(--callcenter-border))',
					foreground: 'hsl(var(--callcenter-foreground))'
				},
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				primary: {
					DEFAULT: 'hsl(var(--primary))',
					foreground: 'hsl(var(--primary-foreground))'
				},
				secondary: {
					DEFAULT: 'hsl(var(--secondary))',
					foreground: 'hsl(var(--secondary-foreground))'
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))'
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))'
				},
				accent: {
					DEFAULT: 'hsl(var(--accent))',
					foreground: 'hsl(var(--accent-foreground))'
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))'
				},
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))'
				},
				sidebar: {
					DEFAULT: 'hsl(var(--sidebar-background))',
					foreground: 'hsl(var(--sidebar-foreground))',
					primary: 'hsl(var(--sidebar-primary))',
					'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
					accent: 'hsl(var(--sidebar-accent))',
					'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
					border: 'hsl(var(--sidebar-border))',
					ring: 'hsl(var(--sidebar-ring))'
				}
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)'
			},
			keyframes: {
				'accordion-down': {
					from: {
						height: '0'
					},
					to: {
						height: 'var(--radix-accordion-content-height)'
					}
				},
				'accordion-up': {
					from: {
						height: 'var(--radix-accordion-content-height)'
					},
					to: {
						height: '0'
					}
				},
				'scan-y': {
					'0%':   { transform: 'translateY(0%)',   opacity: '0.2' },
					'50%':  { transform: 'translateY(2800%)', opacity: '1' },
					'100%': { transform: 'translateY(0%)',   opacity: '0.2' }
				},
				'shimmer': {
					'0%':   { transform: 'translateX(-100%)' },
					'100%': { transform: 'translateX(100%)' }
				},
				'progress-indeterminate': {
					'0%':   { transform: 'translateX(-60%)' },
					'100%': { transform: 'translateX(160%)' }
				}
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out',
				'scan-y': 'scan-y 2s ease-in-out infinite',
				'shimmer': 'shimmer 1.6s linear infinite',
				'progress-indeterminate': 'progress-indeterminate 1.4s ease-in-out infinite'
			}
		}
	},
	plugins: [require("tailwindcss-animate")],
} satisfies Config;
