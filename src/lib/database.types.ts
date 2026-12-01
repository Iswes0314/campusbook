export type Room = {
  id: string;
  name: string;
  floor: number;
  equipment: string[];
};

export type Reservation = {
  id: string;
  room_id: string;
  user_id: string;
  start_time: string;
  end_time: string;
  status: "pending" | "confirmed";
  created_at: string;
};

export type BookingWithRoom = Reservation & { rooms: Room | null };

export type Database = {
  public: {
    Tables: {
      rooms: {
        Row: Room;
        Insert: Omit<Room, "id" | "equipment"> & { id?: string; equipment?: string[] };
        Update: Partial<Room>;
        Relationships: [];
      };
      reservations: {
        Row: Reservation;
        Insert: Pick<Reservation, "room_id" | "user_id" | "start_time" | "end_time">;
        Update: { status?: "confirmed" };
        Relationships: [{
          foreignKeyName: "reservations_room_id_fkey";
          columns: ["room_id"];
          isOneToOne: false;
          referencedRelation: "rooms";
          referencedColumns: ["id"];
        }];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      is_teacher: { Args: Record<PropertyKey, never>; Returns: boolean };
      create_reservation: {
        Args: { p_room_id: string; p_start_time: string; p_end_time: string };
        Returns: Reservation;
      };
      approve_reservation: {
        Args: { p_reservation_id: string };
        Returns: Reservation;
      };
      available_rooms: {
        Args: { p_start_time: string; p_end_time: string; p_floor?: number | null };
        Returns: Room[];
      };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
