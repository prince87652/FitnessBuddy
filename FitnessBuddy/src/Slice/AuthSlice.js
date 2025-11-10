import { loginWithEmail, logoutAuth, signupWithEmail } from "../Firebase/firebase";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

const perssistedUser = (() => {
    try {
        const raw = localStorage.getItem("fb_user");
        return raw ? JSON.parse(raw) : null

    } catch {
        return null
    }
})();

export const signup = createAsyncThunk(
    'auth/signup',
    async ({ email, password, displayName }, { rejectWithValue }) => {


        try {
            const user = await signupWithEmail({ email, password, displayName });
            const payload = {
                uid: user.uid,
                email: user.email,
                displayName: user.displayName || "",
            };
            return payload

        } catch (error) {
            return rejectWithValue(error.message || 'signup Failed')

        }


    }

)

export const login = createAsyncThunk(
    'auth/login',
    async ({ email, password }, { rejectWithValue }) => {
        try {
            const user = await loginWithEmail({ email, password })
            const payload = {
                uid: user.uid,
                email: user.email,
                displayName: user.displayName || ""
            }
            return payload
        } catch (error) {
            return rejectWithValue(error.message || 'login failed')

        }
    }
)

export const logout = createAsyncThunk(
    'auth/logout', async (__dirname, { rejectWithValue }) => {
        try {
            await logoutAuth()
            return true

        } catch (error) {
            return rejectWithValue(error.message || "Logout failed")

        }
    }
)

const authSlice = createSlice({
    name: 'auth',
    initialState: {
        user: perssistedUser,
        status: 'idle',
        error: null,
    },
    reducers: {
        setUser(state, action) {
            state.user = action.payload;
            state.error = null
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(signup.pending, (state) => {
                state.status = 'loading';
                state.error = null
            })
            .addCase(signup.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.user = action.payload;
                localStorage.setItem('fb_user', JSON.stringify(action.payload)

                )
            })
            .addCase(signup.rejected,(state,action)=>{
                state.status = 'failed';
                state.error = action.payload||action.error.message;
            })


            .addCase(login.pending,(state)=>{
                state.status = 'loading';
                state.error = null;
            })
            .addCase(login.fulfilled,(state,action)=>{
                state.status = 'succeeded';
                state.user = action.payload;
                localStorage.setItem('fb_user',JSON.stringify(action.payload))
            })
            .addCase(login.rejected,(state,action)=>{
                state.status = 'failed';
                state.error = action.payload||action.error.message
            })

            .addCase(logout.pending,(state)=>{
                state.status = 'loading';
                state.error = null;
            })
            .addCase(logout.fulfilled,(state)=>{
                state.status = 'idle';
                state.user = null;
                localStorage.removeItem('fb_user');
            })
            .addCase(logout.rejected,(state,action)=>{
                state.status = 'failed';
                state.error = action.payload||action.error.message;
            })
    }

})

export const {setUser} = authSlice.actions;
export default authSlice.reducer