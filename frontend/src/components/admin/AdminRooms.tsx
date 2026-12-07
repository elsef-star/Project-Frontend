import { useState, type FormEvent } from 'react'
import {
  Eye,
  EyeOff,
  Image as ImageIcon,
  Loader2,
  Pencil,
  Plus,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react'
import { toast } from 'sonner'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { SmartImage } from '@/components/common/SmartImage'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'
import { getApiErrorMessage } from '@/lib/errors'
import { useCurrency } from '@/hooks/useCurrency'
import {
  useCreateRoomMutation,
  useDeleteRoomMutation,
  useGetAdminRoomsQuery,
  useUpdateRoomMutation,
} from '@/store/api/roomsApi'
import type { CreateRoomInput, Room, RoomType } from '@/types'

interface RoomFormState {
  roomNumber: string
  floor: string
  title: string
  type: RoomType
  pricePerNight: string
  capacity: string
  sizeSqm: string
  description: string
  amenities: string
  images: string
  isActive: boolean
  isFeatured: boolean
  offerTitle: string
  offerDescription: string
  offerPrice: string
}

const EMPTY_FORM: RoomFormState = {
  roomNumber: '',
  floor: '1',
  title: '',
  type: 'Standard',
  pricePerNight: '',
  capacity: '2',
  sizeSqm: '',
  description: '',
  amenities: '',
  images: '',
  isActive: true,
  isFeatured: false,
  offerTitle: '',
  offerDescription: '',
  offerPrice: '',
}

const ROOM_TYPES: RoomType[] = ['Standard', 'Deluxe', 'Suite', 'Penthouse']

function toForm(room: Room): RoomFormState {
  return {
    roomNumber: room.roomNumber,
    floor: String(room.floor),
    title: room.title,
    type: room.type,
    pricePerNight: String(room.pricePerNight),
    capacity: String(room.capacity),
    sizeSqm: String(room.sizeSqm),
    description: room.description,
    amenities: room.amenities.join('\n'),
    images: room.images.join('\n'),
    isActive: room.isActive,
    isFeatured: room.isFeatured ?? false,
    offerTitle: room.offerTitle ?? '',
    offerDescription: room.offerDescription ?? '',
    offerPrice:
      room.offerPrice === undefined || room.offerPrice === null
        ? ''
        : String(room.offerPrice),
  }
}

function splitList(value: string): string[] {
  return value
    .split(/[\n,]+/)
    .map((item) => item.trim())
    .filter(Boolean)
}

export function AdminRooms() {
  const { formatCurrency, formatCurrencyDetailed } = useCurrency()
  const { data: rooms, isLoading, isError, refetch } = useGetAdminRoomsQuery()
  const [createRoom, { isLoading: isCreating }] = useCreateRoomMutation()
  const [updateRoom, { isLoading: isUpdating }] = useUpdateRoomMutation()
  const [deleteRoom, { isLoading: isDeleting }] = useDeleteRoomMutation()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Room | null>(null)
  const [form, setForm] = useState<RoomFormState>(EMPTY_FORM)
  const [deleteTarget, setDeleteTarget] = useState<Room | null>(null)
  const [busyToggleId, setBusyToggleId] = useState<string | null>(null)

  const saving = isCreating || isUpdating
  const images = splitList(form.images)
  const previewImage = images[0]

  const updateField = <K extends keyof RoomFormState>(
    key: K,
    value: RoomFormState[K]
  ) => {
    setForm((current) => ({ ...current, [key]: value }))
  }

  const openCreate = () => {
    setEditing(null)
    setForm({ ...EMPTY_FORM })
    setDialogOpen(true)
  }

  const openEdit = (room: Room) => {
    setEditing(room)
    setForm(toForm(room))
    setDialogOpen(true)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const payload: CreateRoomInput = {
      roomNumber: form.roomNumber.trim(),
      floor: Number(form.floor),
      title: form.title.trim(),
      type: form.type,
      pricePerNight: Number(form.pricePerNight),
      capacity: Number(form.capacity),
      sizeSqm: Number(form.sizeSqm),
      description: form.description.trim(),
      amenities: splitList(form.amenities),
      images: splitList(form.images),
      isActive: form.isActive,
      isFeatured: form.isFeatured,
      offerTitle: form.offerTitle.trim(),
      offerDescription: form.offerDescription.trim(),
      offerPrice:
        form.offerPrice === '' ? null : Number(form.offerPrice),
    }

    if (
      !payload.roomNumber ||
      !payload.title ||
      !payload.description ||
      !payload.pricePerNight ||
      !payload.sizeSqm ||
      !payload.capacity
    ) {
      toast.error('Please complete all required room details.')
      return
    }

    if (
      payload.pricePerNight < 0 ||
      payload.capacity < 1 ||
      payload.sizeSqm < 1
    ) {
      toast.error('Price, capacity, and size must be valid positive values.')
      return
    }

    if (
      payload.offerPrice !== undefined &&
      payload.offerPrice !== null &&
      (!Number.isFinite(payload.offerPrice) || payload.offerPrice < 0)
    ) {
      toast.error('Special offer price must be a non-negative number.')
      return
    }

    try {
      if (editing) {
        await updateRoom({ id: editing._id, data: payload }).unwrap()
        toast.success('Room updated successfully.')
      } else {
        await createRoom(payload).unwrap()
        toast.success('Room created successfully.')
      }

      setDialogOpen(false)
      setEditing(null)
      setForm({ ...EMPTY_FORM })
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Unable to save this room.'))
    }
  }

  const toggleRoomState = async (
    room: Room,
    field: 'isActive' | 'isFeatured'
  ) => {
    const next =
      field === 'isActive' ? !room.isActive : !(room.isFeatured ?? false)

    setBusyToggleId(room._id)

    try {
      await updateRoom({
        id: room._id,
        data:
          field === 'isActive' ? { isActive: next } : { isFeatured: next },
      }).unwrap()
      toast.success(
        field === 'isActive'
          ? next
            ? 'Room is now visible to guests.'
            : 'Room hidden from the public site.'
          : next
            ? 'Room added to featured selection.'
            : 'Room removed from featured selection.'
      )
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Unable to update this room.'))
    } finally {
      setBusyToggleId(null)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) {
      return
    }

    try {
      await deleteRoom(deleteTarget._id).unwrap()
      toast.success('Room deleted.')
      setDeleteTarget(null)
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Unable to delete this room.'))
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-serif text-3xl font-semibold text-navy">
            Manage Rooms
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Add suites, edit rates, and control what appears on the site.
          </p>
        </div>
        <Button variant="gold" onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Add New Room
        </Button>
      </div>

      <Card className="overflow-hidden border-border/70">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="space-y-3 p-6">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="h-16 animate-pulse rounded-lg bg-muted" />
              ))}
            </div>
          ) : null}

          {isError ? (
            <div className="flex flex-col items-center gap-3 py-14 text-center">
              <p className="text-sm text-muted-foreground">
                Unable to load rooms.
              </p>
              <Button variant="outline" onClick={() => refetch()}>
                Try again
              </Button>
            </div>
          ) : null}

          {!isLoading && !isError && rooms && rooms.length === 0 ? (
            <div className="flex flex-col items-center gap-4 py-16 text-center">
              <p className="text-sm text-muted-foreground">
                No rooms have been created yet.
              </p>
              <Button variant="gold" onClick={openCreate}>
                <Plus className="mr-2 h-4 w-4" />
                Create the first room
              </Button>
            </div>
          ) : null}

          {!isLoading && !isError && rooms && rooms.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Room</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Floor</TableHead>
                    <TableHead>Rate</TableHead>
                    <TableHead>Capacity</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rooms.map((room) => (
                    <TableRow key={room._id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <SmartImage
                            src={room.images[0]}
                            alt={room.title}
                            containerClassName="h-11 w-14 shrink-0 rounded-md"
                          />
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-navy">
                              {room.title}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              #{room.roomNumber} Â· {room.sizeSqm} mÂ²
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{room.type}</Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {room.floor}
                      </TableCell>
                      <TableCell>
                        <p className="font-semibold text-navy">
                          {formatCurrency(room.pricePerNight)}
                        </p>
                        <p className="text-[10px] text-muted-foreground">per night</p>
                        {room.offerPrice !== undefined &&
                        room.offerPrice !== null ? (
                          <p className="mt-1 flex items-center gap-1 text-[10px] font-semibold text-[#8a6a2f]">
                            <Sparkles className="h-3 w-3" />
                            Offer {formatCurrency(room.offerPrice)}
                          </p>
                        ) : null}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {room.capacity} guests
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1.5">
                          <Badge variant={room.isActive ? 'success' : 'secondary'}>
                            {room.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                          {room.isFeatured ? (
                            <Badge variant="gold">
                              <Star className="mr-1 h-3 w-3 fill-current" />
                              Featured
                            </Badge>
                          ) : null}
                          {room.offerTitle ? (
                            <Badge variant="warning">Offer live</Badge>
                          ) : null}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            title={
                              room.isActive ? 'Hide from public site' : 'Publish room'
                            }
                            onClick={() => toggleRoomState(room, 'isActive')}
                            disabled={busyToggleId === room._id}
                          >
                            {room.isActive ? (
                              <Eye className="h-3.5 w-3.5" />
                            ) : (
                              <EyeOff className="h-3.5 w-3.5" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            title={
                              room.isFeatured
                                ? 'Remove from featured rooms'
                                : 'Add to featured rooms'
                            }
                            onClick={() => toggleRoomState(room, 'isFeatured')}
                            disabled={busyToggleId === room._id}
                          >
                            <Star
                              className={`h-3.5 w-3.5 ${
                                room.isFeatured ? 'fill-champagne text-champagne' : ''
                              }`}
                            />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEdit(room)}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            <span className="sr-only sm:not-sr-only sm:ml-1.5">
                              Edit
                            </span>
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                            onClick={() => setDeleteTarget(room)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit room' : 'Add new room'}</DialogTitle>
            <DialogDescription>
              {editing
                ? 'Update the suite details shown to guests.'
                : 'Create a new suite and publish it to the reservation site.'}
            </DialogDescription>
          </DialogHeader>

          <form id="room-form" onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="room-number">Room number *</Label>
                <Input
                  id="room-number"
                  value={form.roomNumber}
                  onChange={(event) => updateField('roomNumber', event.target.value)}
                  placeholder="e.g. 301"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="room-title">Title *</Label>
                <Input
                  id="room-title"
                  value={form.title}
                  onChange={(event) => updateField('title', event.target.value)}
                  placeholder="e.g. Caspian Signature Suite"
                />
              </div>
              <div className="space-y-2">
                <Label>Room type</Label>
                <Select
                  value={form.type}
                  onValueChange={(value) => updateField('type', value as RoomType)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ROOM_TYPES.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Floor</Label>
                <Select
                  value={form.floor}
                  onValueChange={(value) => updateField('floor', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">Floor 1</SelectItem>
                    <SelectItem value="2">Floor 2</SelectItem>
                    <SelectItem value="3">Floor 3</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="room-price">Price per night (USD) *</Label>
                <Input
                  id="room-price"
                  type="number"
                  min="0"
                  step="1"
                  value={form.pricePerNight}
                  onChange={(event) => updateField('pricePerNight', event.target.value)}
                  placeholder="450"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="room-size">Size (mÂ²) *</Label>
                <Input
                  id="room-size"
                  type="number"
                  min="1"
                  value={form.sizeSqm}
                  onChange={(event) => updateField('sizeSqm', event.target.value)}
                  placeholder="65"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="room-capacity">Capacity *</Label>
                <Input
                  id="room-capacity"
                  type="number"
                  min="1"
                  value={form.capacity}
                  onChange={(event) => updateField('capacity', event.target.value)}
                  placeholder="2"
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label>Placement</Label>
                <div className="grid gap-2 sm:grid-cols-2">
                  <Button
                    type="button"
                    variant={form.isActive ? 'emerald' : 'outline'}
                    className="justify-start"
                    onClick={() => updateField('isActive', !form.isActive)}
                  >
                    {form.isActive ? (
                      <Eye className="mr-2 h-4 w-4" />
                    ) : (
                      <EyeOff className="mr-2 h-4 w-4" />
                    )}
                    {form.isActive ? 'Active â€” visible to guests' : 'Inactive â€” hidden'}
                  </Button>
                  <Button
                    type="button"
                    variant={form.isFeatured ? 'gold' : 'outline'}
                    className="justify-start"
                    onClick={() => updateField('isFeatured', !form.isFeatured)}
                  >
                    <Star
                      className={`mr-2 h-4 w-4 ${
                        form.isFeatured ? 'fill-current' : ''
                      }`}
                    />
                    {form.isFeatured ? 'Featured on homepage' : 'Not featured'}
                  </Button>
                </div>
              </div>
            </div>

            <div className="space-y-4 rounded-xl border border-champagne/30 bg-ivory/70 p-4">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-accent shadow-sm">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-navy">Special stay offer</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Optional. Offer details appear on the room card and details page.
                  </p>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-[1fr_10rem]">
                <div className="space-y-2">
                  <Label htmlFor="offer-title">Offer headline</Label>
                  <Input
                    id="offer-title"
                    value={form.offerTitle}
                    onChange={(event) => updateField('offerTitle', event.target.value)}
                    placeholder="Weekend Escape â€” breakfast for two"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="offer-price">Offer price (USD)</Label>
                  <Input
                    id="offer-price"
                    type="number"
                    min="0"
                    step="1"
                    value={form.offerPrice}
                    onChange={(event) => updateField('offerPrice', event.target.value)}
                    placeholder="420"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="offer-description">Offer description</Label>
                <Textarea
                  id="offer-description"
                  rows={3}
                  value={form.offerDescription}
                  onChange={(event) =>
                    updateField('offerDescription', event.target.value)
                  }
                  placeholder="Two nights, daily breakfast, and 2 PM late checkoutâ€¦"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="room-description">Description *</Label>
              <Textarea
                id="room-description"
                rows={4}
                value={form.description}
                onChange={(event) => updateField('description', event.target.value)}
                placeholder="Describe the suite, its outlook, and signature detailsâ€¦"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="room-amenities">
                  Amenities <span className="text-muted-foreground">(one per line)</span>
                </Label>
                <Textarea
                  id="room-amenities"
                  rows={5}
                  value={form.amenities}
                  onChange={(event) => updateField('amenities', event.target.value)}
                  placeholder={'Sea view\nPrivate balcony\nNespresso machine'}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="room-images">
                  Image URLs <span className="text-muted-foreground">(one per line)</span>
                </Label>
                <Textarea
                  id="room-images"
                  rows={5}
                  value={form.images}
                  onChange={(event) => updateField('images', event.target.value)}
                  placeholder="https://images.unsplash.com/..."
                />
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-border bg-ivory">
              <div className="flex items-center gap-2 border-b border-border px-4 py-2 text-xs font-semibold text-muted-foreground">
                <ImageIcon className="h-3.5 w-3.5" />
                Image preview
              </div>
              <SmartImage
                src={previewImage}
                alt="Room preview"
                containerClassName="h-40 w-full"
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button type="submit" variant="gold" disabled={saving}>
                {saving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Savingâ€¦
                  </>
                ) : editing ? (
                  'Save changes'
                ) : (
                  'Create room'
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) {
            setDeleteTarget(null)
          }
        }}
        title="Delete this room?"
        description={
          deleteTarget
            ? `${deleteTarget.title} (#${deleteTarget.roomNumber}) will be permanently removed. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete room"
        loading={isDeleting}
        onConfirm={handleDelete}
      />

      {deleteTarget ? (
        <p className="text-xs text-muted-foreground">
          Deleting a room removes it from the public site. Existing booking records
          may still reference it.
        </p>
      ) : null}

      {!isLoading && !isError && rooms && rooms.length > 0 ? (
        <p className="text-xs text-muted-foreground">
          Total potential nightly revenue across active rooms:{' '}
          <span className="font-semibold text-navy">
            {formatCurrencyDetailed(
              rooms
                .filter((room) => room.isActive)
                .reduce((sum, room) => sum + room.pricePerNight, 0)
            )}
          </span>
        </p>
      ) : null}
    </div>
  )
}



