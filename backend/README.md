# Nurse Authentication Backend

This is a standalone Django REST Framework backend containing the `nurse_accounts`
app extracted from the CMS Authentication project.

## Included APIs

- `POST /api/nurse_accounts/login/`
- `POST /api/nurse_accounts/forgot-password/`
- `POST /api/nurse_accounts/reset-password/`

## MongoDB compatibility

The backend connects directly through `nurse_accounts/db.py`. By default it uses:

- MongoDB URI: `mongodb://127.0.0.1:27017/`
- Database: `patient_auth_db`
- Collection: `nurses`

This intentionally reuses the nurse collection from the original CMS project.
It does not import `patient_accounts` or require the Patient backend to run.

## Windows PowerShell setup

1. Extract this ZIP.
2. Open PowerShell in the extracted `Nurse_Authentication` folder.
3. Create a virtual environment:

   ```powershell
   python -m venv .venv
   ```

4. Activate it:

   ```powershell
   .\.venv\Scripts\Activate.ps1
   ```

5. Install dependencies:

   ```powershell
   python -m pip install --upgrade pip
   python -m pip install -r requirements.txt
   ```

6. Create your local environment file:

   ```powershell
   Copy-Item .env.example .env
   ```

7. Edit `.env` and enter your own Django secret key and Gmail SMTP credentials.
   Do not share `.env` or upload it publicly.

8. Check the project:

   ```powershell
   python manage.py check
   ```

9. Apply Django's built-in SQLite migrations:

   ```powershell
   python manage.py migrate
   ```

10. Start the server:

   ```powershell
   python manage.py runserver 8001
   ```

The nurse API base URL will be `http://127.0.0.1:8001/api/nurse_accounts/`.

## Important notes

- The original Patient backend is not included or modified.
- No `.venv`, real `.env`, SQLite database, email password, or MongoDB credentials
  are included in this ZIP.
- Nurse documents remain in the existing MongoDB `patient_auth_db.nurses` collection.
- The password-reset email link points to the frontend URL configured by
  `NURSE_PASSWORD_RESET_URL`. Update it when the Nurse Portal frontend is available.
- The existing Nurse JWT authentication class is configured as the default DRF
  authentication class in this standalone project.
