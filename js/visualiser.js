class SATVisualizer {
	static DrawPolygon( ctx , polygon , color = 'blue' ) {
		const vertices  = polygon.GetWorldVertices();
		ctx.strokeStyle = color;
		ctx.lineWidth   = 2;
		ctx.beginPath();
		// Рисуем полигон
		ctx.moveTo(vertices[ 0 ][ 0 ], vertices[ 0 ][ 1 ]);
		for ( let i = 1; i < vertices.length; i++ ) {
			ctx.lineTo( vertices[ i ][ 0 ] , vertices[ i ][ 1 ] );
		}
		ctx.closePath();
		ctx.stroke();
		// Рисуем вершины
		ctx.fillStyle = color;
		for ( const vertex of vertices ) {
			ctx.beginPath();
			ctx.arc( vertex[ 0 ] , vertex[ 1 ] , 3, 0, Math.PI * 2 );
			ctx.fill();
		}
		// Рисуем нормали (оси)
		const normals = polygon.GetWorldNormals();
		for ( let i = 0; i < vertices.length; i++ ) {
			const center = CreateVector2F(
				( vertices[ i ][ 0 ] + vertices[ (i + 1) % vertices.length][ 0 ] ) * 0.5,
				( vertices[ i ][ 1 ] + vertices[ (i + 1) % vertices.length][ 1 ] ) * 0.5
			);
			const normalEnd = PlusVector2F( center , MultiplyVector2F( normals[ i ] , 20 ) );
			ctx.strokeStyle = 'red';
			ctx.beginPath();
			ctx.moveTo( center[ 0 ] , center[ 1 ] );
			ctx.lineTo( normalEnd[ 0 ] , normalEnd[ 1 ] );
			ctx.stroke();
		}
	}

	static DrawCollisionInfo( ctx , collisionInfo ) {
		if ( !collisionInfo.collision ) return;
		// Рисуем MTV
		if (collisionInfo.mtv) {
			ctx.strokeStyle = 'green';
			ctx.lineWidth   = 2;
			ctx.beginPath();
			ctx.moveTo( collisionInfo.contactPoint[ 0 ] , collisionInfo.contactPoint[ 1 ] );
			ctx.lineTo(
				collisionInfo.contactPoint[ 0 ] + collisionInfo.mtv[ 0 ] * 5,
				collisionInfo.contactPoint[ 1 ] + collisionInfo.mtv[ 1 ] * 5
			);
			ctx.stroke();
		}
		// Рисуем точку контакта
		if ( collisionInfo.contactPoint ) {
			ctx.fillStyle = 'red';
			ctx.beginPath();
			ctx.arc( collisionInfo.contactPoint[ 0 ] , collisionInfo.contactPoint[ 1 ] , 5 , 0 , Math.PI * 2 );
			ctx.fill();
		}
	}
}