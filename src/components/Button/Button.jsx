import styles from './styles.module.scss';
import classNames from 'classnames';

function Button({
  type = 'button',
  onClick,
  content,
  isPrimary = true,
  disabled = false,
  className = '',
  ...rest
}) {
  const { btn, primaryBtn, secondaryBtn } = styles;

  return (
    <button
      type={type}                // tránh bị submit form ngoài ý muốn
      onClick={onClick}          // << QUAN TRỌNG
      disabled={disabled}
      className={classNames(btn, className, {
        [primaryBtn]: isPrimary,
        [secondaryBtn]: !isPrimary,
      })}
      {...rest}
    >
      {content}
    </button>
  );
}

export default Button;
