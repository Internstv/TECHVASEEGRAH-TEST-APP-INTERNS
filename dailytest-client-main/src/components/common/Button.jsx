// frontend/src/components/common/Button.jsx
import React from 'react';

function Button({ children, onClick, type = 'button', disabled = false, className, variant = 'primary', size = 'md', curve = 'curve', fullWidth = false }) {
    // Define base classes
    const baseClasses = 'font-semibold focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-200';
    
    // Define variant classes
    const variantClasses = {
        primary: 'btn-primary',
        secondary: 'btn-secondary',
        tertiary: 'btn-tertiary',
    };
    
    // Define size classes
    const sizeClasses = {
        xs: 'btn-xs',
        sm: 'btn-sm',
        md: 'btn-md',
        lg: 'btn-lg',
        xl: 'btn-xl',
        '2xl': 'btn-2xl',
    };
    
    // Define curve classes
    const curveClasses = {
        curve: 'btn-curve',
        quad: 'btn-quad-curve',
        full: 'rounded-full',
        none: 'rounded-none',
    };
    
    // Define width classes
    const widthClasses = fullWidth ? 'w-full' : '';
    
    // Combine all classes
    const classes = `${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${curveClasses[curve]} ${widthClasses} ${className || ''}`;
    
    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={classes}
        >
            {children}
        </button>
    );
}

export default Button;