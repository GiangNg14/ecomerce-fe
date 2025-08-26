import { useState, useContext } from 'react';
import { FiEye } from 'react-icons/fi';
import { FiEyeOff } from 'react-icons/fi';
import styles from './styles.module.scss';

import { useFormik } from 'formik';
import * as Yup from 'yup';

import Button from '@components/Button/Button';
import { ToastContext } from '@/contexts/ToastProvider';
import { useNavigate } from 'react-router-dom';
import { register, signIn, getInfo } from '@/apis/authService';
import { SideBarContext } from '@/contexts/SideBarProvider';
import { StoreContext } from '@/contexts/StoreProvider';
import Cookies from 'js-cookie';

function Login() {
  const [isShowPassword, setIsShowPassword] = useState(false);
  const [isShowCfPassword, setIsShowCfPassword] = useState(false);
  const [isRegistered, setIsRegistered] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const { toast } = useContext(ToastContext);
  const { setIsOpen, handleGetListProductCart } = useContext(SideBarContext);
  const { setUserId, setUserInfo } = useContext(StoreContext);

  const navigate = useNavigate();
  const formik = useFormik({
    initialValues: {
      email: '',
      password: '',
    },
    validationSchema: Yup.object({
      email: Yup.string()
        .email('Invalid email address')
        .required('Email is required'),
      password: Yup.string()
        .min(6, 'Password must be at least 6 characters')
        .required('Password is required'),
      cfPassword: Yup.string().oneOf(
        [Yup.ref('password'), null],
        'Passwords must match'
      ),
    }),
    onSubmit: async (values) => {
      if (isLoading) return;

      const { email, password } = values;
      setIsLoading(true);

      if (!isRegistered) {
        try {
          await register({ email, password });
          toast.success('Register successful');
          setIsRegistered(true);   // ✅ chỉ cần chuyển state
          setIsOpen(false);        // đóng popup
          setIsLoading(false);
        } catch (err) {
          toast.error('Register fail');
          setIsLoading(false);
        }
      }

      if (isRegistered) {
        try {
          const res = await signIn({ email, password });
          const { token, refreshToken, user } = res.data;

          // lưu vào context + cookie
          setUserId(user.id);
          setUserInfo(user);
          Cookies.set('token', token);
          Cookies.set('refreshToken', refreshToken);
          Cookies.set('userId', user.id);

          toast.success('Login successful');
          setIsOpen(false);
          handleGetListProductCart(user.id, 'cart');

          // ✅ navigate sau khi context đã được set
          navigate('/');
          window.location.reload();
          setIsLoading(false);
        } catch (err) {
          toast.error(err.response?.data?.message || 'Login failed');
          setIsLoading(false);
        }
      }

    },
  });

  
  const handleShowPassword = () => {
    setIsShowPassword(!isShowPassword);
  };
  const handleShowCfPassword = () => {
    setIsShowCfPassword(!isShowCfPassword);
  };
  const handleToggle = () => {
    setIsRegistered(!isRegistered);
    formik.resetForm();
  };

  return (
    <div className='py-6'>
      <h2 className={styles.title}>{isRegistered ? 'ĐĂNG NHẬP' : 'ĐĂNG KÝ'}</h2>
      <form className={styles.form} onSubmit={formik.handleSubmit}>
        <div className={styles.boxInput}>
          <label>
            Email <span>*</span>
          </label>
          <input
            id='email'
            type='text'
            placeholder='Email'
            onBlur={formik.handleBlur}
            onChange={formik.handleChange}
            value={formik.values.email}
          />
          {formik.errors.email && formik.touched.email && (
            <p className={styles.error}>{formik.errors.email}</p>
          )}
        </div>
        <div className={styles.boxInput}>
          <label>
            Mật khẩu <span>*</span>
          </label>
          <input
            id='password'
            name='password'
            type={isShowPassword ? 'text' : 'password'}
            placeholder='Password'
            className={styles.password}
            onBlur={formik.handleBlur}
            onChange={formik.handleChange}
            value={formik.values.password}
          />
          <div className={styles.btnIcon} onClick={handleShowPassword}>
            {isShowPassword ? <FiEyeOff /> : <FiEye />}
          </div>
          {formik.errors.password && formik.touched.password && (
            <p className={styles.error}>{formik.errors.password}</p>
          )}
        </div>
        {!isRegistered ? (
          <div className={styles.boxInput}>
            <label>
              Xác nhận mật khẩu <span>*</span>
            </label>
            <input
              id='cfPassword'
              name='cfPassword'
              type={isShowCfPassword ? 'text' : 'password'}
              placeholder='Confirm Password'
              className={styles.password}
              onBlur={formik.handleBlur}
              onChange={formik.handleChange}
              value={formik.values.cfPassword}
              isRequired
            />
            <div className={styles.btnIcon} onClick={handleShowCfPassword}>
              {isShowCfPassword ? <FiEyeOff /> : <FiEye />}
            </div>
            {formik.errors.cfPassword && formik.touched.cfPassword && (
              <p className={styles.error}>{formik.errors.cfPassword}</p>
            )}
          </div>
        ) : null}
        {isRegistered ? (
          <div className={styles.checkBox}>
            <input
              id='rememberMe'
              type='checkbox'
              onBlur={formik.handleBlur}
              onChange={formik.handleChange}
              value={formik.values.password}
            />
            <span>Remember me</span>
          </div>
        ) : null}

        <div className={styles.btnGroup}>
          <div
            className={styles.btn}
          // onClick={() => {
          //   toast.success('Success');
          // }}
          >
            <Button
              type='submit'
              content={
                isLoading
                  ? 'Loading...'
                  : isRegistered
                    ? 'Đăng nhập'
                    : 'Đăng ký'
              }
            />
          </div>
          <div className={styles.btn} onClick={handleToggle}>
            <Button
              type='button'
              isPrimary={false}
              content={
                isRegistered ? 'Bạn chưa có tài khoản?' : 'Bạn đã có tài khoản?'
              }
            />
          </div>
        </div>
      </form>

      <div className={styles.forgotPassword}>Quên mật khẩu?</div>
    </div>
  );
}

export default Login;
