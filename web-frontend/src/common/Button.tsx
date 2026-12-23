import { motion, type HTMLMotionProps } from 'framer-motion';

type Variant = 'primary' | 'lime' | 'secondary' | 'ghost' | 'danger' | 'dark' | 'coral';
const styles: Record<Variant, string> = {
  primary: 'bg-forest text-ivory hover:bg-forest-700 shadow-[0_3px_0_#0E2A21]',
  lime: 'bg-lime text-forest hover:bg-lime-deep shadow-[0_3px_0_#0E2A21]',
  coral: 'bg-coral text-forest hover:bg-coral-deep shadow-[0_3px_0_#0E2A21]',
  secondary: 'bg-white text-forest border border-ivory-line hover:border-forest',
  ghost: 'text-forest hover:bg-forest/10',
  danger: 'bg-coral text-forest hover:bg-coral-deep shadow-[0_3px_0_#0E2A21]',
  dark: 'bg-forest-700 text-ivory hover:bg-forest-600',
};

interface Props extends Omit<HTMLMotionProps<'button'>, 'children'> { variant?: Variant; size?: 'sm' | 'md' | 'lg'; children?: React.ReactNode }

export default function Button({ variant = 'primary', size = 'md', className = '', children, ...rest }: Props) {
  const sz = size === 'sm' ? 'px-3.5 py-2 text-sm' : size === 'lg' ? 'px-6 py-3.5 text-base' : 'px-4 py-2.5 text-sm';
  return (
    <motion.button whileHover={{ y: -1 }} whileTap={{ y: 2, scale: 0.98 }} {...rest}
      className={`inline-flex items-center justify-center gap-2 rounded-2xl font-semibold transition-colors disabled:opacity-45 disabled:shadow-none ${sz} ${styles[variant]} ${className}`}>
      {children}
    </motion.button>
  );
}
