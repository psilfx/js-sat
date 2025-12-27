class SAT {
    /**
     * Проверяет столкновение между двумя полигонами
     * @param {Polygon} polyA - первый полигон
     * @param {Polygon} polyB - второй полигон
     * @returns {Object} информация о столкновении
     */
    static CheckCollision(polyA, polyB) {
        // Получаем вершины в мировых координатах
        const verticesA = polyA.GetWorldVertices();
        const verticesB = polyB.GetWorldVertices();
        // Получаем нормали (оси для проекции)
        const normalsA = polyA.GetWorldNormals();
        const normalsB = polyB.GetWorldNormals();
        // Объединяем все нормали для проверки
        const allNormals = [ ...normalsA , ...normalsB ];
        let minOverlap   = Infinity;
        let smallestAxis = null;
        // Проверяем каждую ось (нормаль)
        for ( const axis of allNormals ) {
            // Нормализуем ось (на всякий случай)
            const normalizedAxis = VectorNormalize2F( axis );
            // Проецируем полигон A на ось
            const projectionA = this.ProjectPolygon( verticesA , normalizedAxis );
            // Проецируем полигон B на ось
            const projectionB = this.ProjectPolygon( verticesB , normalizedAxis );
            // Проверяем перекрытие проекций
            const overlap = this.GetOverlap( projectionA , projectionB );
            // Если хотя бы на одной оси нет перекрытия - полигоны не пересекаются
            if ( overlap <= 0 ) {
                return {
                    collision: false,
                    axis: null,
                    overlap: 0
                };
            }
            // Запоминаем минимальное перекрытие и соответствующую ось
            if ( overlap < minOverlap ) {
                minOverlap   = overlap;
                smallestAxis = normalizedAxis;
            }
        }
        // Если перекрытие есть на всех осях - полигоны пересекаются
        return {
            collision: true,
            axis: smallestAxis,
            overlap: minOverlap,
            mtv: smallestAxis ? MultiplyVector2F( smallestAxis , minOverlap ) : null
        };
    }
    /**
     * Проецирует полигон на ось
     * @param {Array} vertices - вершины полигона
     * @param {Vector2} axis - ось для проекции
     * @returns {Object} min и max значения проекции
     */
    static ProjectPolygon( vertices , axis ) {
        // Инициализируем min и max значения
        let min = DotVectors2F( axis , vertices[ 0 ] );
        let max = min;
        // Проецируем каждую вершину и находим min/max
        for ( let i = 1; i < vertices.length; i++ ) {
            const projection = DotVectors2F( axis , vertices[ i ] );
            
            if ( projection < min ) min = projection;
            if ( projection > max ) max = projection;
        }
        return { min, max };
    }
    /**
     * Вычисляет перекрытие двух проекций
     * @param {Object} projA - проекция первого полигона {min, max}
     * @param {Object} projB - проекция второго полигона {min, max}
     * @returns {number} величина перекрытия (0 или меньше - нет перекрытия)
     */
    static GetOverlap( projA , projB ) {
        // Есть 4 варианта расположения интервалов:
        // 1. A полностью слева от B: A.max < B.min
        // 2. A полностью справа от B: A.min > B.max
        // 3. Они перекрываются
        // 4. Один содержит другой
        // Проверяем, перекрываются ли интервалы
        if ( projA.max < projB.min || projB.max < projA.min ) {
            return 0; // Нет перекрытия
        }
        // Вычисляем величину перекрытия
        return Math.min( projA.max , projB.max ) - Math.max( projA.min , projB.min );
    }
    /**
     * Расширенная проверка с вычислением точки контакта и MTV
     */
    static GetCollisionInfo( polyA , polyB ) {
        const basicCheck = this.CheckCollision( polyA , polyB );
        if ( !basicCheck.collision ) {
            return basicCheck;
        }
        // Добавляем дополнительную информацию
        const result = {
            ...basicCheck,
            contactPoint: null,
            contactNormal: null
        };
        // Определяем направление MTV (от A к B)
        // Проверяем направление оси относительно центров полигонов
        const centerA    = this.GetPolygonCenter( polyA.GetWorldVertices() );
        const centerB    = this.GetPolygonCenter( polyB.GetWorldVertices() );
        const centerDiff = SubtractVectors2F( centerB , centerA );
        // Если ось направлена в сторону центра B, разворачиваем ее
        if ( DotVectors2F( result.axis , centerDiff ) < 0 ) {
            result.axis = MultiplyVector2F( result.axis , -1 );
            result.mtv  = MultiplyVector2F( result.axis , result.overlap );
        }
        // Находим точку контакта (упрощенный метод)
        result.contactPoint = this.FindContactPoint(
            polyA.GetWorldVertices(),
            polyB.GetWorldVertices(),
            result.axis
        );
        return result;
    }
    /**
     * Находит центр полигона (среднее всех вершин)
     */
    static GetPolygonCenter( vertices ) {
        let sumX = 0;
        let sumY = 0;
        for ( const vertex of vertices ) {
            sumX += vertex[ 0 ];
            sumY += vertex[ 1 ];
        }
        return CreateVector2F( sumX / vertices.length , sumY / vertices.length );
    }
    /**
     * Находит точку контакта (упрощенная версия)
     */
    static FindContactPoint( verticesA , verticesB , collisionNormal ) {
        // Ищем ближайшую вершину из A к B
        let closestVertexA = verticesA[ 0 ];
        let minDistanceA   = Infinity;
        for ( const vertex of verticesA ) {
            // Проекция на нормаль столкновения
            const distance = DotVectors2F( vertex , collisionNormal );
            if (distance < minDistanceA) {
                minDistanceA   = distance;
                closestVertexA = vertex;
            }
        }
        // Ищем ближайшую вершину из B к A (в противоположном направлении)
        let closestVertexB   = verticesB[ 0 ];
        let minDistanceB     = Infinity;
        const oppositeNormal = MultiplyVector2F( collisionNormal , -1 );
        for ( const vertex of verticesB ) {
            const distance = DotVectors2F( vertex , oppositeNormal );
            if ( distance < minDistanceB ) {
                minDistanceB   = distance;
                closestVertexB = vertex;
            }
        }
        // Средняя точка между ближайшими вершинами
        return CreateVector2F(
            ( closestVertexA[ 0 ] + closestVertexB[ 0 ] ) * 0.5,
            ( closestVertexA[ 1 ] + closestVertexB[ 1 ] ) * 0.5
        );
    }
}