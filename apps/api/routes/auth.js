const { Router } = require('express');
const { supabase } = require('../supabase.js');
const { validateLoginInput, validateRegisterInput, hashPassword, verifyPassword, sanitizeUser } = require('../services/authService.js');


const router = Router();

/**
 * POST /api/auth/login
 * Masuk ke sistem menggunakan username dan password
 */
router.post('/login', async (req, res, next) => {
  try {
    const username = req.body.username ?? req.body.userName;
    const password = req.body.password;

    const validation = validateLoginInput({ username, password });
    if (!validation.isValid) {
      return res.status(400).json({
        message: 'Username dan password wajib diisi.',
        errors: validation.errors
      });
    }

    let { data: user, error } = await supabase
      .from('tabel_pengguna')
      .select('*')
      .ilike('username', validation.sanitized.username)
      .maybeSingle();

    if (error) throw error;

    const envAdminUser = (process.env.DEFAULT_ADMIN_USERNAME || 'admin').toLowerCase();
    const envKasirUser = (process.env.DEFAULT_KASIR_USERNAME || 'kasir').toLowerCase();
    const envAdminPass = process.env.DEFAULT_ADMIN_PASSWORD;
    const envKasirPass = process.env.DEFAULT_KASIR_PASSWORD;

    // Jika akun bawaan belum ada di database, buat otomatis dari kredensial .env
    if (!user) {
      if (
        validation.sanitized.username === envAdminUser &&
        envAdminPass &&
        validation.sanitized.password === envAdminPass
      ) {
        const { data: newUser } = await supabase
          .from('tabel_pengguna')
          .insert({
            username: envAdminUser,
            password: hashPassword(envAdminPass),
            nama_lengkap: 'Administrator Warung',
            role: 'admin'
          })
          .select('*')
          .single();
        if (newUser) user = newUser;
      } else if (
        validation.sanitized.username === envKasirUser &&
        envKasirPass &&
        validation.sanitized.password === envKasirPass
      ) {
        const { data: newUser } = await supabase
          .from('tabel_pengguna')
          .insert({
            username: envKasirUser,
            password: hashPassword(envKasirPass),
            nama_lengkap: 'Kasir Warung',
            role: 'kasir'
          })
          .select('*')
          .single();
        if (newUser) user = newUser;
      }

      if (!user) {
        return res.status(401).json({ message: 'Username atau password salah.' });
      }
    }

    let isMatch = verifyPassword(validation.sanitized.password, user.password);
    let matchedViaEnv = false;

    // Sinkronisasi jika password akun bawaan diubah di file .env
    if (!isMatch) {
      if (
        validation.sanitized.username === envAdminUser &&
        envAdminPass &&
        validation.sanitized.password === envAdminPass
      ) {
        isMatch = true;
        matchedViaEnv = true;
      } else if (
        validation.sanitized.username === envKasirUser &&
        envKasirPass &&
        validation.sanitized.password === envKasirPass
      ) {
        isMatch = true;
        matchedViaEnv = true;
      }
    }

    if (!isMatch) {
      return res.status(401).json({ message: 'Username atau password salah.' });
    }

    // Jika password di database masih plain text atau baru diperbarui via .env, otomatis update hash scrypt
    if (!user.password.startsWith('scrypt:') || matchedViaEnv) {
      const newHash = hashPassword(validation.sanitized.password);
      supabase
        .from('tabel_pengguna')
        .update({ password: newHash })
        .eq('id_pengguna', user.id_pengguna)
        .then(() => {})
        .catch((err) => console.error('Gagal meng-upgrade hash password:', err.message));
    }

    const safeUser = sanitizeUser(user);
    const token = Buffer.from(`${user.id_pengguna}:${Date.now()}`).toString('base64');

    res.json({
      message: 'Login berhasil.',
      token,
      user: safeUser
    });
  } catch (error) {
    console.error('Auth Error (register):', error);
    const status = error.status || 500;
    res.status(status).json({
      message: error.message || 'Terjadi kesalahan pada proses registrasi.',
      detail: error.message,
    });
  }
});

/**
 * POST /api/auth/register
 * Mendaftarkan akun pengguna baru
 */
router.post('/register', async (req, res, next) => {
  try {
    const username = req.body.username;
    const password = req.body.password;
    const namaLengkap = req.body.nama_lengkap ?? req.body.namaLengkap;
    const role = req.body.role ?? 'kasir';

    const validation = validateRegisterInput({
      username,
      password,
      nama_lengkap: namaLengkap,
      role
    });

    if (!validation.isValid) {
      return res.status(400).json({
        message: 'Data registrasi tidak valid.',
        errors: validation.errors
      });
    }

    // Cek duplikasi username
    const { data: existing, error: checkError } = await supabase
      .from('tabel_pengguna')
      .select('id_pengguna')
      .ilike('username', validation.sanitized.username)
      .maybeSingle();

    if (checkError) throw checkError;

    if (existing) {
      return res.status(409).json({ message: 'Username sudah digunakan oleh akun lain.' });
    }

    const hashedPassword = hashPassword(validation.sanitized.password);

    const { data, error } = await supabase
      .from('tabel_pengguna')
      .insert({
        username: validation.sanitized.username,
        password: hashedPassword,
        nama_lengkap: validation.sanitized.nama_lengkap,
        role: validation.sanitized.role
      })
      .select('id_pengguna, username, nama_lengkap, role, created_at')
      .single();

    if (error) throw error;

    res.status(201).json({
      message: 'Pengguna baru berhasil didaftarkan.',
      user: data
    });
  } catch (error) {
    console.error('Auth Error (register):', error);
    const status = error.status || 500;
    res.status(status).json({
      message: error.message || 'Terjadi kesalahan pada proses registrasi.',
      detail: error.message,
    });
  }
});

/**
 * GET /api/auth/users
 * Mendapatkan daftar seluruh akun pengguna
 */
router.get('/users', async (_req, res, next) => {
  try {
    const { data, error } = await supabase
      .from('tabel_pengguna')
      .select('id_pengguna, username, nama_lengkap, role, created_at')
      .order('created_at', { ascending: true });

    if (error) throw error;
    res.json(data || []);
  } catch (error) {
    console.error('Auth Error (register):', error);
    const status = error.status || 500;
    res.status(status).json({
      message: error.message || 'Terjadi kesalahan pada proses registrasi.',
      detail: error.message,
    });
  }
});

/**
 * POST /api/auth/logout
 * Keluar dari sistem
 */
router.post('/logout', (_req, res) => {
  res.json({ message: 'Logout berhasil.' });
});



module.exports = router;
