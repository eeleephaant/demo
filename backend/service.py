import asyncpg
import asyncio
import hashlib
import datetime

conn: asyncpg.connection.Connection

async def try_connect():
    global conn
    try:
        conn = await asyncpg.connect(host='localhost', database='gruz', password='postgres', user='postgres')
        a = await conn.fetch("SELECT * FROM users")
        print("Database connected:", len(a), "users")

        admin_exists = await conn.fetchrow("SELECT id FROM users WHERE login = 'admin'")
        if not admin_exists:
            hashed_password = hashlib.sha256('gruzovik2024'.encode('utf-8')).hexdigest()
            await conn.execute(
                "INSERT INTO users (login, password_hash, full_name, email, role) VALUES ($1, $2, $3, $4, $5)",
                'admin',
                hashed_password,
                'Administrator',
                'admin@example.com',
                'admin'
            )
            print("Admin user created")

    except Exception as e:
        print("Database connection failed:", str(e))
        raise e


async def login_user(login: str, password: str) -> dict | None:
	res = await conn.fetchrow(
		"SELECT id, full_name, email, login, password_hash, role FROM users WHERE login = $1",
		login
	)
	if res and hashlib.sha256(password.encode('utf-8')).hexdigest() == res['password_hash']:
		return dict(res)
	return None


async def register_user(login: str, password: str, full_name: str, email: str) -> bool:
	hashed_password = hashlib.sha256(password.encode('utf-8')).hexdigest()
	await conn.execute(
		"INSERT INTO users (login, password_hash, full_name, email, role) VALUES ($1, $2, $3, $4, $5)",
		login,
		hashed_password,
        full_name,
        email,
        "user"
	)
	return True

async def create_ship_request(departure_date: str,
	mass: int,
	dimension: str,
	dest_address: str,
	shipping_address: str,
	type: str,
	user_id: int):
	# Parse the departure_date string to datetime object
	departure_datetime = datetime.datetime.strptime(departure_date, '%Y-%m-%d %H:%M:%S')
	request_id = await conn.fetchval(
		"""
		INSERT INTO shipping_requests (
			departure_date,
			mass,
			dimension,
			dest_address,
			shipping_address,
			type,
			user_id
		) VALUES ($1,$2,$3,$4,$5,$6,$7)
		RETURNING id
		""",
		departure_datetime,
		mass,
		dimension,
		dest_address,
		shipping_address,
		type,
		user_id
	)
	return request_id

async def get_shipments(user_id: int, role: str) -> list[dict]:
	if role == 'admin':
		res = await conn.fetch("SELECT * FROM shipping_requests ORDER BY id")
	else:
		res = await conn.fetch("SELECT * FROM shipping_requests WHERE user_id = $1 ORDER BY id", user_id)
	shipments = []
	for row in res:
		shipment = dict(row)
		# Convert datetime to string for frontend
		if shipment['departure_date']:
			shipment['departure_date'] = shipment['departure_date'].strftime('%Y-%m-%d %H:%M:%S')
		if shipment['approved_at']:
			shipment['approved_at'] = shipment['approved_at'].strftime('%Y-%m-%d %H:%M:%S')
		shipments.append(shipment)
	return shipments

async def approve_shipment(shipment_id: int) -> bool:
	res = await conn.execute("UPDATE shipping_requests SET approved_at = NOW() WHERE id = $1", shipment_id)
	return res == "UPDATE 1"

async def reject_shipment(shipment_id: int) -> bool:
	res = await conn.execute("UPDATE shipping_requests SET approved_at = NULL WHERE id = $1", shipment_id)
	return res == "UPDATE 1"

async def delete_shipment(shipment_id: int) -> bool:
	res = await conn.execute("DELETE FROM shipping_requests WHERE id = $1", shipment_id)
	return res == "DELETE 1"

if __name__ == '__main__':
    asyncio.run(try_connect())
