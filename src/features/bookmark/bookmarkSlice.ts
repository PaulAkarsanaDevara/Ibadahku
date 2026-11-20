import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { addBookmark, deleteBookmark, listBookmark, updateCatatanBookmark } from '@/db/queries';
import type { Bookmark } from '@/types';

interface BookmarkState {
  items: Bookmark[];
  dimuat: boolean;
}

export const loadBookmarks = createAsyncThunk('bookmark/load', () => listBookmark());

export const toggleBookmark = createAsyncThunk(
  'bookmark/toggle',
  async (
    input: Pick<Bookmark, 'tipe' | 'refId' | 'label'>,
    { getState },
  ): Promise<{ tambah: Bookmark } | { hapusId: number }> => {
    const { items } = (getState() as { bookmark: BookmarkState }).bookmark;
    const ada = items.find((b) => b.tipe === input.tipe && b.refId === input.refId);
    if (ada?.id !== undefined) {
      await deleteBookmark(ada.id);
      return { hapusId: ada.id };
    }
    const data: Bookmark = { ...input, createdAt: Date.now() };
    data.id = await addBookmark(data);
    return { tambah: data };
  },
);

export const hapusBookmark = createAsyncThunk('bookmark/hapus', async (id: number) => {
  await deleteBookmark(id);
  return id;
});

export const simpanCatatan = createAsyncThunk(
  'bookmark/catatan',
  async ({ id, catatan }: { id: number; catatan: string }) => {
    const bersih = catatan.trim();
    await updateCatatanBookmark(id, bersih);
    return { id, catatan: bersih };
  },
);

const bookmarkSlice = createSlice({
  name: 'bookmark',
  initialState: { items: [], dimuat: false } as BookmarkState,
  reducers: {},
  extraReducers: (b) => {
    b.addCase(loadBookmarks.fulfilled, (state, a) => {
      state.items = a.payload;
      state.dimuat = true;
    });
    b.addCase(toggleBookmark.fulfilled, (state, a) => {
      if ('tambah' in a.payload) state.items.unshift(a.payload.tambah);
      else {
        const id = a.payload.hapusId;
        state.items = state.items.filter((x) => x.id !== id);
      }
    });
    b.addCase(simpanCatatan.fulfilled, (state, a) => {
      const item = state.items.find((x) => x.id === a.payload.id);
      if (item) item.catatan = a.payload.catatan || undefined;
    });
    b.addCase(hapusBookmark.fulfilled, (state, a) => {
      state.items = state.items.filter((x) => x.id !== a.payload);
    });
  },
});

export default bookmarkSlice.reducer;
