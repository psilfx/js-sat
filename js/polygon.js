class Polygon {
    constructor( vertices = [] ) {
        this.vertices = vertices; // Массив Vector2
        this.position = CreateVector2F( 0 , 0 );
        this.rotation = 0;
        this.CalculateNormals();
    }
    // Создание квадрата (удобный конструктор)
    static CreateSquare( width , height , centerX = 0 , centerY = 0 ) {
        const halfW = width * 0.5;
        const halfH = height * 0.5;
        return new Polygon([
            CreateVector2F( -halfW , -halfH ),
            CreateVector2F( halfW , -halfH ),
            CreateVector2F( halfW , halfH ),
            CreateVector2F( -halfW , halfH )
        ]);
    }
	Translate( vector ) {
		this.position = PlusVector2F( this.position , vector );
	}
    // Рассчитываем нормали (перпендикуляры) к ребрам
    CalculateNormals() {
        this.normals = [];
        const count  = this.vertices.length;
        for ( let i = 0; i < count; i++ ) {
            const current = this.vertices[ i ];
            const next   = this.vertices[ ( i + 1 ) % count ];
            const edge   = SubtractVectors2F( next , current );
            const normal = VectorNormalize2F( PerpVector2F( edge ) );
            this.normals.push( normal );
        }
    }
    // Получить мировые координаты вершин (с учетом позиции и поворота)
    GetWorldVertices() {
        if ( this.rotation === 0 ) {
            // Если нет поворота, просто добавляем позицию
            return this.vertices.map( v => PlusVector2F( v , this.position ) );
        }
        // Если есть поворот, применяем матрицу поворота
        const cos = Math.cos( this.rotation );
        const sin = Math.sin( this.rotation );
        return this.vertices.map(v => {
            // Поворот относительно центра (0,0)
            const rotatedX = v[ 0 ] * cos - v[ 1 ] * sin;
            const rotatedY = v[ 0 ] * sin + v[ 1 ] * cos;
            // Затем применяем позицию
            return CreateVector2F(
                rotatedX + this.position[ 0 ],
                rotatedY + this.position[ 1 ]
            );
        });
    }
    
    // Получить нормали в мировых координатах (с учетом поворота)
    GetWorldNormals() {
        if ( this.rotation === 0 ) {
            return this.normals.map( n => VectorCopy2F( n ) );
        }
        // Нормали тоже нужно повернуть
        const cos = Math.cos( this.rotation );
        const sin = Math.sin( this.rotation );
        return this.normals.map( n => {
            return CreateVector2F(
                n[ 0 ] * cos - n[ 1 ] * sin,
                n[ 0 ] * sin + n[ 1 ] * cos
            );
        } );
    }
}