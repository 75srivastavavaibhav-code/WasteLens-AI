import React from 'react';
import { motion } from 'framer-motion';

const Card = ({
  children,
  className = '',
  hover = true,
  animate = true,
  delay = 0
}) => {
  const cardClasses = `glass-card rounded-xl p-6 ${hover ? 'glass-card-hover' : ''} ${className}`;

  if (!animate) {
    return <div className={cardClasses}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className={cardClasses}
    >
      {children}
    </motion.div>
  );
};

export default Card;
