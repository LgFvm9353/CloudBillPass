import React,{
    useState,
    useEffect,
    useCallback,
    useRef,
} from 'react';
import { useNavigate } from 'react-router-dom';
import{
    Cell,
    Input,
    Button,
    Checkbox,
    Toast,
} from'zarm';
import s from './style.module.less'
import cx from 'classnames'
import CustomIcon from'@/components/CustomIcon'
import {login, register} from '@/api' // 添加register导入
import useAuthStore from '@/store/useAuthStore';

const Login=()=>{ 
    const navigate=useNavigate();
    const [type,setType]=useState('login');
    const [username,setUsername]=useState('');
    const [password,setPassword]=useState('');
    const [confirmPassword,setConfirmPassword]=useState(''); // 新增确认密码状态
    useEffect(()=>{
        document.title='登录'
    },[])
    const onSubmit=async ()=>{
        if(!username){
            Toast.show('请输入用户名');
            return;
        }
        if(!password){
            Toast.show('请输入密码');
            return;
        }
        
        // 注册时验证确认密码
        if(type === 'register'){
            if(!confirmPassword){
                Toast.show('请确认密码');
                return;
            }
            if(password !== confirmPassword){
                Toast.show('两次密码输入不一致');
                return;
            }
        }
        
        try{
            if(type=='login'){
                const {data}=await login(username,password)
                useAuthStore.getState().login({
                  accessToken: data.token,
                  refreshToken: data.refreshToken,
                  user: data.user || null
                });
                navigate('/')
            } else if(type === 'register') {
                await register(username,password);
                Toast.show('注册成功，请登录');
                setType('login'); // 注册成功后切换到登录
                setPassword(''); // 清空密码
                setConfirmPassword(''); // 清空确认密码
            }
        }catch(err){
            Toast.show(err.message);
        }
    }
     
    return (  
        <div className={s.auth}>
            <div className={s.head}/>
                <div className={s.tab}>
                    <span className={cx({[s.active]: type==='login'})} onClick={()=>setType('login')}>登录</span>
                    <span className={cx({[s.active]: type==='register'})} onClick={()=>setType('register')}>注册</span>
                </div>
                <div className={s.form}>
                    <Cell icon={<CustomIcon type="zhanghao"/>}>
                        <Input 
                            clearable
                            type="text"
                            placeholder="请输入账号"
                            onChange={(value)=>setUsername(value)}
                        />
                    </Cell>

                    <Cell icon={<CustomIcon type="mima"/>}>
                        <Input 
                            clearable
                            type="text"
                            placeholder="请输入密码"
                            onChange={(value)=>setPassword(value)}
                        />
                    </Cell>
                    {
                        type=="register"?(<Cell icon={<CustomIcon type="mima"/>}>
                            <Input
                                clearable
                                type="password"
                                placeholder="请重复输入密码"
                                onChange={(value)=>setConfirmPassword(value)} // 修改为confirmPassword
                                value={confirmPassword}
                            />
                        </Cell>):null
                    }
                    <div className={s.operation}>
                        {
                            type=="register"?(<div className={s.agree}>
                                 <Checkbox/>
                                 <label className="text-light">阅读并同意<a href="">《使用条款》</a></label>
                            </div>):null
                        }
                        <Button onClick={onSubmit} block theme="primary">{type=="login"?"登录":"注册"}</Button>
                    </div>
                </div>
        </div>
    )
}
export default Login;