
import React from 'react'
import './button.css'

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
	label?: React.ReactNode
	loading?: boolean
	icon?: React.ReactNode
}

const SparkleIcon = () => (
	<svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
		<path d="M12 2l1.9 4.1L18 8l-4.1 1.9L12 14l-1.9-4.1L6 8l4.1-1.9L12 2z" fill="white" opacity="0.95" />
		<path d="M4 14l.9 1.9L7 17l-1.1 1.1L4 19l-.9-1.9L2 16l1.1-1.1L4 14z" fill="white" opacity="0.7" />
	</svg>
)

const Button: React.FC<Props> = ({ label, children, loading = false, icon, className = '', disabled, ...rest }) => {
	const isDisabled = disabled || loading

	return (
		<button
			className={`lm-btn ${className} ${loading ? 'loading' : ''}`}
			disabled={isDisabled}
			{...rest}
		>
			<span className="lm-btn-glow" />
			<span className="lm-btn-content">
				<span className="lm-btn-icon" aria-hidden>
					{icon ?? <SparkleIcon />}
				</span>
				<span className="lm-btn-label">{label ?? children}</span>
			</span>
		</button>
	)
}

export default Button
