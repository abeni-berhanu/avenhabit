import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { mediaUrl } from '../lib/format';
import { supabase, unwrap } from '../lib/supabase';
import { uploadImage } from '../services/media';

export default function Profile() {
  const { session, profile } = useAuth();
  const [message, setMessage] = useState('');
  const change = async (e) => {
    try {
      const avatar = await uploadImage('media', session.user.id, e.target.files[0]);
      unwrap(await supabase.from('profiles').update({ avatar }).eq('id', session.user.id));
      window.location.reload();
    } catch (err) { setMessage(err.message); }
  };
  return (
    <>
      <h1 className="hi">Profile</h1>
      <div className="lux" style={{ textAlign: 'center' }}>
        <div className="av big">{profile?.avatar ? <img src={mediaUrl(profile.avatar)} alt="" /> : profile?.full_name?.[0]}</div>
        <h2>{profile?.full_name}</h2>
        <p className="m">{session.user.email}</p>
        <p className="m">{session.user.user_metadata.phone}</p>
      </div>
      <label className="b s" style={{ display: 'block', textAlign: 'center' }}>Change photo<input hidden type="file" accept="image/*" onChange={change} /></label>
      <p className="m">Profile photos are stored at a public link.</p>
      <p role="alert">{message}</p>
    </>
  );
}
