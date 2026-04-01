<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

interface Category {
  id: number; name: string; slug: string; isActive: boolean
}
interface Product {
  id: number; name: string; description: string
  price: number | { ch?: number; gr?: number; single?: number }
  imageUrl: string | null; category: Category
  isAvailable: boolean; stock: number
  createdAt: string; updatedAt: string; badge?: string
}

const CAT = {
  CAFE_CALIENTE:  { id: 1,  name: 'Café Caliente',        slug: 'cafe-caliente',      isActive: true },
  SINCAFE_CAL:    { id: 2,  name: 'Sin Café Caliente',     slug: 'sincafe-caliente',   isActive: true },
  CAFE_ALCOHOL:   { id: 3,  name: 'Café + Alcohol',        slug: 'cafe-alcohol',       isActive: true },
  CAFE_FRIO:      { id: 4,  name: 'Frío/Frappé Café',      slug: 'frio-cafe',          isActive: true },
  SINCAFE_FRIO:   { id: 5,  name: 'Frío/Frappé Sin Café',  slug: 'frio-sincafe',       isActive: true },
  TES:            { id: 6,  name: 'Tés',                   slug: 'tes',                isActive: true },
  TISANAS:        { id: 7,  name: 'Tisanas',               slug: 'tisanas',            isActive: true },
  SMOOTHIES:      { id: 8,  name: 'Smoothies',             slug: 'smoothies',          isActive: true },
  OTRAS_BEBIDAS:  { id: 9,  name: 'Otras Bebidas',         slug: 'otras-bebidas',      isActive: true },
  CREPAS_DULCES:  { id: 10, name: 'Crepas Dulces',         slug: 'crepas-dulces',      isActive: true },
  CREPAS_SALADAS: { id: 11, name: 'Crepas Saladas',        slug: 'crepas-saladas',     isActive: true },
  BOCADILLOS:     { id: 12, name: 'Bocadillos y Postres',  slug: 'bocadillos',         isActive: true },
} as const

const mk = (id: number, name: string, desc: string, price: Product['price'], cat: Category, badge?: string): Product =>
  ({ id, name, description: desc, price, imageUrl: null, category: cat, isAvailable: true, stock: 99, createdAt: '', updatedAt: '', badge })

const products = ref<Product[]>([
  // CAFÉ CALIENTE
  mk(1,  'Americano',                 'Espresso con agua caliente',                    35,  CAT.CAFE_CALIENTE),
  mk(2,  'Expresso',                  'Café espresso puro',                            30,  CAT.CAFE_CALIENTE),
  mk(3,  'Expresso Doble',            'Doble shot de espresso',                        35,  CAT.CAFE_CALIENTE),
  mk(4,  'Expresso Cortado',          'Espresso con un toque de leche',               35,  CAT.CAFE_CALIENTE),
  mk(5,  'Machiato',                  'Espresso con espuma de leche',                  40,  CAT.CAFE_CALIENTE),
  mk(6,  'Latte',                     'Espresso con leche vaporizada',                 55,  CAT.CAFE_CALIENTE),
  mk(7,  'Capuccino',                 'Espresso con leche y espuma',                   55,  CAT.CAFE_CALIENTE),
  mk(8,  'Capuccino Cajeta',          'Capuccino con cajeta artesanal',               65,  CAT.CAFE_CALIENTE),
  mk(9,  'Capuccino Crema Irlandesa', 'Capuccino con crema irlandesa',                65,  CAT.CAFE_CALIENTE),
  mk(10, 'Capuccino Menta',           'Capuccino con toque de menta',                 65,  CAT.CAFE_CALIENTE),
  mk(11, 'Capuccino Vainilla',        'Capuccino con vainilla',                       65,  CAT.CAFE_CALIENTE),
  mk(12, 'Mochaccino',                'Café con chocolate',                           65,  CAT.CAFE_CALIENTE),
  mk(13, 'Mochaccino Fresa',          'Café con chocolate y fresa',                   75,  CAT.CAFE_CALIENTE),
  mk(14, 'Mochaccino Menta',          'Café con chocolate y menta',                   75,  CAT.CAFE_CALIENTE),
  mk(15, 'Chai Latte Expresso',       'Chai latte con shot de espresso',              70,  CAT.CAFE_CALIENTE),
  mk(16, 'Mazapan Latte Expresso',    'Latte con sabor a mazapán y espresso',         70,  CAT.CAFE_CALIENTE),
  mk(17, 'Nutellatte',                'Latte con Nutella',                            80,  CAT.CAFE_CALIENTE, '⭐'),
  // SIN CAFÉ CALIENTE
  mk(18, 'Chai Latte',                'Mezcla de especias con leche',                 65,  CAT.SINCAFE_CAL),
  mk(19, 'Chocolate Caliente',        'Chocolate artesanal caliente',                 65,  CAT.SINCAFE_CAL),
  mk(20, 'Chocolate Blanco',          'Chocolate blanco caliente',                    70,  CAT.SINCAFE_CAL),
  mk(21, 'Taro Caliente',             'Bebida de taro con leche',                     65,  CAT.SINCAFE_CAL),
  mk(22, 'Mazapán Caliente',          'Bebida caliente con sabor a mazapán',          65,  CAT.SINCAFE_CAL),
  mk(23, 'Pistache Caliente',         'Bebida caliente con pistache',                 65,  CAT.SINCAFE_CAL),
  mk(24, 'Vainilla Caliente',         'Bebida caliente con vainilla',                 65,  CAT.SINCAFE_CAL),
  mk(25, 'Matcha Latte',              'Matcha japonés con leche',                     65,  CAT.SINCAFE_CAL),
  mk(26, 'Horchata Caliente',         'Horchata tradicional caliente',                65,  CAT.SINCAFE_CAL),
  // CAFÉ + ALCOHOL
  mk(27, 'Capuccino Baileys',         'Capuccino con licor Baileys',                  95,  CAT.CAFE_ALCOHOL),
  mk(28, 'Capuccino Amaretto',        'Capuccino con licor Amaretto',                 100, CAT.CAFE_ALCOHOL),
  mk(29, 'Capuccino Frangelico',      'Capuccino con licor Frangelico',               95,  CAT.CAFE_ALCOHOL),
  mk(30, 'Café Irlandés',             'Café con whisky irlandés y crema',             90,  CAT.CAFE_ALCOHOL),
  // FRÍO/FRAPPÉ CAFÉ
  mk(31, 'Latte Frío',                'Latte en frío',                                {ch:60,gr:70},  CAT.CAFE_FRIO),
  mk(32, 'Capuccino Frío',            'Capuccino frío',                               {ch:60,gr:70},  CAT.CAFE_FRIO),
  mk(33, 'Capuccino Cajeta Frío',     'Capuccino cajeta en frío',                     {ch:70,gr:80},  CAT.CAFE_FRIO),
  mk(34, 'Mocha Frío',                'Mocha en frío',                                {ch:65,gr:75},  CAT.CAFE_FRIO),
  mk(35, 'Nutella Frío',              'Frappé de Nutella',                            {ch:80,gr:90},  CAT.CAFE_FRIO, '⭐'),
  mk(36, 'Americano Frío',            'Americano en frío',                            {ch:35,gr:40},  CAT.CAFE_FRIO),
  mk(37, 'Cold Brew',                 'Café infusionado en frío 24h',                 {ch:40,gr:45},  CAT.CAFE_FRIO),
  mk(38, 'Affogato',                  'Café con helado de vainilla',                  {single:75},    CAT.CAFE_FRIO),
  mk(39, 'Affogato Licor de Café',    'Affogato con licor de café',                   {single:95},    CAT.CAFE_FRIO),
  mk(40, 'Affogato Baileys',          'Affogato con Baileys',                         {single:100},   CAT.CAFE_FRIO),
  mk(41, 'Affogato Amaretto',         'Affogato con Amaretto',                        {single:105},   CAT.CAFE_FRIO),
  mk(42, 'Affogato Frangelico',       'Affogato con Frangelico',                      {single:100},   CAT.CAFE_FRIO),
  // FRÍO/FRAPPÉ SIN CAFÉ
  mk(43, 'Chocolate Frío',            'Frappé de chocolate',                          {ch:65,gr:75},  CAT.SINCAFE_FRIO),
  mk(44, 'Chocolate Blanco Frío',     'Frappé de chocolate blanco',                   {ch:75,gr:85},  CAT.SINCAFE_FRIO),
  mk(45, 'Mazapán Frío',              'Frappé de mazapán',                            {ch:65,gr:75},  CAT.SINCAFE_FRIO),
  mk(46, 'Taro Frío',                 'Frappé de taro',                               {ch:65,gr:75},  CAT.SINCAFE_FRIO),
  mk(47, 'Matcha Frío',               'Frappé de matcha',                             {ch:65,gr:75},  CAT.SINCAFE_FRIO),
  mk(48, 'Coco Tropical',             'Frappé tropical de coco',                      {ch:65,gr:75},  CAT.SINCAFE_FRIO),
  mk(49, 'Fresas con Crema',          'Frappé de fresas con crema',                   {ch:65,gr:75},  CAT.SINCAFE_FRIO),
  mk(50, 'Zarzamora',                 'Frappé de zarzamora',                          {ch:65,gr:75},  CAT.SINCAFE_FRIO),
  mk(51, 'Óreo',                      'Frappé de Oreo',                               {ch:75,gr:85},  CAT.SINCAFE_FRIO),
  mk(52, 'ChocoMenta',                'Frappé de chocolate con menta',                {ch:80,gr:90},  CAT.SINCAFE_FRIO),
  mk(53, 'Pink Limonade',             'Frappé pink lemonade',                         {ch:65,gr:75},  CAT.SINCAFE_FRIO),
  mk(54, 'Chai Frío',                 'Frappé de chai',                               {ch:65,gr:75},  CAT.SINCAFE_FRIO),
  mk(55, 'Ferrero',                   'Frappé de Ferrero Rocher',                     {ch:90,gr:100}, CAT.SINCAFE_FRIO, '⭐'),
  mk(56, 'Horchata Frío',             'Frappé de horchata',                           {ch:65,gr:75},  CAT.SINCAFE_FRIO),
  mk(57, 'Horchata/Nuez',             'Frappé de horchata con nuez',                  {ch:70,gr:80},  CAT.SINCAFE_FRIO),
  mk(58, 'Pistache Frío',             'Frappé de pistache',                           {ch:70,gr:80},  CAT.SINCAFE_FRIO),
  mk(59, 'Cereza',                    'Frappé de cereza',                             {ch:65,gr:75},  CAT.SINCAFE_FRIO),
  mk(60, 'Mora Azul',                 'Frappé de mora azul',                          {ch:65,gr:75},  CAT.SINCAFE_FRIO),
  mk(61, 'Vainilla Frío',             'Frappé de vainilla',                           {ch:70,gr:80},  CAT.SINCAFE_FRIO),
  // TÉS
  mk(62, 'Tepuccino Blanco/Durazno',  'Té con leche, blanco y durazno',               65, CAT.TES),
  mk(63, 'Tepuccino Verde',           'Té verde con leche',                           65, CAT.TES),
  mk(64, 'Tepuccino Rojo',            'Té rojo con leche',                            65, CAT.TES),
  mk(65, 'Tepuccino Negro',           'Té negro con leche',                           65, CAT.TES),
  mk(66, 'Matcha Natural (sin azúcar)','Matcha puro sin endulzar con leche',          80, CAT.TES),
  mk(67, 'Leche Dorada (Cúrcuma)',    'Leche dorada con cúrcuma',                     80, CAT.TES),
  mk(68, 'Té Blanco/Durazno',         'Té blanco con durazno en agua',                55, CAT.TES),
  mk(69, 'Té Verde',                  'Té verde en agua',                             55, CAT.TES),
  mk(70, 'Té Rojo',                   'Té rojo en agua',                              55, CAT.TES),
  mk(71, 'Té Negro',                  'Té negro en agua',                             55, CAT.TES),
  mk(72, 'Matcha Natural Agua',       'Matcha sin azúcar en agua',                    70, CAT.TES),
  // TISANAS
  mk(73, 'Tisana Rooibos',            'Planta de origen sudafricano y manzana',        60, CAT.TISANAS),
  mk(74, 'Tisana Ice Breaker',        'Hierba buena, menta, escaramujo, ortiga, jamaica',60, CAT.TISANAS),
  mk(75, 'Tisana Blue Eyes',          'Jamaica, escaramujo, manzana, cáscara naranja, aciano',60, CAT.TISANAS),
  mk(76, 'Tisana Manzana Arándano',   'Manzana y arándano',                           60, CAT.TISANAS),
  mk(77, 'Tisana Moras de la Selva',  'Pasa de corinto, jamaica, sultana, escaramujo, fresa',60, CAT.TISANAS),
  mk(78, 'Tisana Jengibre Mandarin',  'Jengibre y mandarina',                         60, CAT.TISANAS),
  mk(79, 'Tisana Frutas Caribeñas',   'Jamaica, escaramujo, manzana, naranja, aciano',60, CAT.TISANAS),
  mk(80, 'Tisana Bora Bora',          'Jamaica, manzana, jengibre, naranja, maracuyá, caléndula',60, CAT.TISANAS),
  mk(81, 'Tisana Fresa Kiwi',         'Fresa y kiwi',                                 60, CAT.TISANAS),
  mk(82, 'Tisana Ponche de Guayaba',  'Ponche de guayaba',                            60, CAT.TISANAS),
  // SMOOTHIES
  mk(83, 'Smoothie Fresa',            'Smoothie natural de fresa',                    {ch:85,gr:95},  CAT.SMOOTHIES),
  mk(84, 'Smoothie Mango',            'Smoothie natural de mango',                    {ch:85,gr:95},  CAT.SMOOTHIES),
  mk(85, 'Smoothie Frutos Rojos',     'Smoothie de frutos rojos mixtos',              {ch:85,gr:95},  CAT.SMOOTHIES),
  mk(86, 'Smoothie Piña',             'Smoothie natural de piña',                     {ch:75,gr:85},  CAT.SMOOTHIES),
  mk(87, 'Smoothie Pica Fresa',       'Smoothie de fresa con toque picante',          {ch:90,gr:100}, CAT.SMOOTHIES, '🌶️'),
  mk(88, 'Smoothie Mango Chamoy',     'Smoothie de mango con chamoy',                 {ch:90,gr:100}, CAT.SMOOTHIES, '🌶️'),
  // OTRAS BEBIDAS
  mk(89, 'Agua Bonafont 600ml',       'Agua natural embotellada',                     30, CAT.OTRAS_BEBIDAS),
  mk(90, 'Agua Perrier 330ml',        'Agua mineral gasificada',                      50, CAT.OTRAS_BEBIDAS),
  mk(91, 'Agua Garci Crespo 275ml',   'Agua mineral natural',                         45, CAT.OTRAS_BEBIDAS),
  mk(92, 'Limonada 16oz',             'Limonada fresca',                              60, CAT.OTRAS_BEBIDAS),
  mk(93, 'Naranjada 16oz',            'Naranjada fresca',                             60, CAT.OTRAS_BEBIDAS),
  mk(94, 'CocaCola',                  'Refresco Coca Cola',                           45, CAT.OTRAS_BEBIDAS),
  mk(95, 'Coca Cola sin azúcar',      'Refresco Coca Cola Zero',                      45, CAT.OTRAS_BEBIDAS),
  // CREPAS DULCES - 1 ingrediente
  mk(96,  'Crepa Cajeta',             'Crepa con cajeta',                             70,  CAT.CREPAS_DULCES),
  mk(97,  'Crepa Nutella',            'Crepa con Nutella',                            75,  CAT.CREPAS_DULCES),
  mk(98,  'Crepa Lechera',            'Crepa con lechera',                            70,  CAT.CREPAS_DULCES),
  mk(99,  'Crepa Philadelphia',       'Crepa con queso Philadelphia',                 70,  CAT.CREPAS_DULCES),
  mk(100, 'Crepa Mermelada Fresa',    'Crepa con mermelada de fresa',                 65,  CAT.CREPAS_DULCES),
  mk(101, 'Crepa Merm. Zarzamora',    'Crepa con mermelada de zarzamora',             65,  CAT.CREPAS_DULCES),
  mk(102, 'Crepa Plátano',            'Crepa con plátano',                            70,  CAT.CREPAS_DULCES),
  mk(103, 'Crepa Fresa',              'Crepa con fresa fresca',                       80,  CAT.CREPAS_DULCES),
  mk(104, 'Crepa Durazno',            'Crepa con durazno',                            75,  CAT.CREPAS_DULCES),
  // Cajeta combos
  mk(105, 'Cajeta + Nuez',                  'Cajeta con nuez',                        80,  CAT.CREPAS_DULCES),
  mk(106, 'Cajeta + Philly + Nuez',         'Cajeta, Philadelphia y nuez',            90,  CAT.CREPAS_DULCES),
  mk(107, 'Cajeta + Philadelphia',          'Cajeta con Philadelphia',                80,  CAT.CREPAS_DULCES),
  mk(108, 'Cajeta + Plátano',              'Cajeta con plátano',                     80,  CAT.CREPAS_DULCES),
  mk(109, 'Cajeta + Fresa',               'Cajeta con fresa',                        85,  CAT.CREPAS_DULCES),
  mk(110, 'Cajeta + Philly + Plátano',     'Cajeta, Philadelphia y plátano',          90,  CAT.CREPAS_DULCES),
  mk(111, 'Cajeta + Philly + Fresa',       'Cajeta, Philadelphia y fresa',            95,  CAT.CREPAS_DULCES),
  mk(112, 'Cajeta + Helado',               'Cajeta con helado',                       80,  CAT.CREPAS_DULCES),
  mk(113, 'Cajeta + Philly + Helado',      'Cajeta, Philadelphia y helado',           90,  CAT.CREPAS_DULCES),
  mk(114, 'Cajeta + Malvaviscos',          'Cajeta con malvaviscos',                  75,  CAT.CREPAS_DULCES),
  // Nutella combos
  mk(115, 'Nutella + Nuez',                'Nutella con nuez',                        85,  CAT.CREPAS_DULCES),
  mk(116, 'Nutella + Philly + Nuez',       'Nutella, Philadelphia y nuez',            95,  CAT.CREPAS_DULCES),
  mk(117, 'Nutella + Philadelphia',        'Nutella con Philadelphia',                90,  CAT.CREPAS_DULCES),
  mk(118, 'Nutella + Plátano',             'Nutella con plátano',                     85,  CAT.CREPAS_DULCES),
  mk(119, 'Nutella + Fresa',               'Nutella con fresa',                       90,  CAT.CREPAS_DULCES),
  mk(120, 'Nutella + Philly + Plátano',    'Nutella, Philadelphia y plátano',         95,  CAT.CREPAS_DULCES),
  mk(121, 'Nutella + Philly + Fresa',      'Nutella, Philadelphia y fresa',           100, CAT.CREPAS_DULCES, '⭐'),
  mk(122, 'Nutella + Helado',              'Nutella con helado',                      85,  CAT.CREPAS_DULCES),
  mk(123, 'Nutella + Philly + Helado',     'Nutella, Philadelphia y helado',          95,  CAT.CREPAS_DULCES),
  mk(124, 'Nutella + Malvaviscos',         'Nutella con malvaviscos',                 80,  CAT.CREPAS_DULCES),
  // Philadelphia combos
  mk(125, 'Philly + Nuez',                 'Philadelphia con nuez',                   80,  CAT.CREPAS_DULCES),
  mk(126, 'Philly + Plátano',              'Philadelphia con plátano',                80,  CAT.CREPAS_DULCES),
  mk(127, 'Philly + Fresa',                'Philadelphia con fresa',                  85,  CAT.CREPAS_DULCES),
  mk(128, 'Philly + Durazno',              'Philadelphia con durazno',                80,  CAT.CREPAS_DULCES),
  mk(129, 'Philly + Helado',               'Philadelphia con helado',                 80,  CAT.CREPAS_DULCES),
  mk(130, 'Philly + Malvaviscos',          'Philadelphia con malvaviscos',            75,  CAT.CREPAS_DULCES),
  // Mermelada Fresa
  mk(131, 'M. Fresa + Philadelphia',       'Merm. de fresa con Philadelphia',         75,  CAT.CREPAS_DULCES),
  mk(132, 'M. Fresa + Plátano',            'Merm. de fresa con plátano',              75,  CAT.CREPAS_DULCES),
  mk(133, 'M. Fresa + Helado',             'Merm. de fresa con helado',               75,  CAT.CREPAS_DULCES),
  mk(134, 'M. Fresa + Philly + Helado',    'Merm. fresa, Philadelphia y helado',      85,  CAT.CREPAS_DULCES),
  mk(135, 'M. Fresa + Malvaviscos',        'Merm. de fresa con malvaviscos',          70,  CAT.CREPAS_DULCES),
  // Mermelada Zarzamora
  mk(136, 'M. Zarzamora + Philadelphia',   'Merm. de zarzamora con Philadelphia',     75,  CAT.CREPAS_DULCES),
  mk(137, 'M. Zarzamora + Plátano',        'Merm. de zarzamora con plátano',          75,  CAT.CREPAS_DULCES),
  mk(138, 'M. Zarzamora + Helado',         'Merm. de zarzamora con helado',           75,  CAT.CREPAS_DULCES),
  mk(139, 'M. Zarzamora + Philly + Helado','Merm. zarzamora, Philadelphia y helado',  85,  CAT.CREPAS_DULCES),
  mk(140, 'M. Zarzamora + Malvaviscos',    'Merm. de zarzamora con malvaviscos',      70,  CAT.CREPAS_DULCES),
  // CREPAS SALADAS
  mk(141, 'Jamón Philadelphia',            'Crepa de jamón con Philadelphia',          80,  CAT.CREPAS_SALADAS),
  mk(142, 'Jamón Queso Manchego',          'Jamón con queso manchego',                80,  CAT.CREPAS_SALADAS),
  mk(143, 'Jamón Champiñón',              'Jamón con champiñón',                     80,  CAT.CREPAS_SALADAS),
  mk(144, 'Jamón Champiñón Philadelphia', 'Jamón, champiñón y Philadelphia',          90,  CAT.CREPAS_SALADAS),
  mk(145, 'Jamón Champiñón Manchego',     'Jamón, champiñón y manchego',              90,  CAT.CREPAS_SALADAS),
  mk(146, 'Champiñón Philadelphia',       'Champiñón con Philadelphia',               85,  CAT.CREPAS_SALADAS),
  mk(147, 'Champiñón Queso Manchego',     'Champiñón con queso manchego',             85,  CAT.CREPAS_SALADAS),
  mk(148, 'Hawaiana',                     'Piña, queso manchego y jamón',             90,  CAT.CREPAS_SALADAS),
  mk(149, 'Crepa Pizza Hawaiana',         'Salsa italiana, piña, manchego y jamón',   100, CAT.CREPAS_SALADAS, '⭐'),
  mk(150, 'Crepa Pizza Pepperoni',        'Salsa italiana, pepperoni y manchego',     95,  CAT.CREPAS_SALADAS),
  // BOCADILLOS Y POSTRES
  mk(151, 'Pay de Queso con Zarzamora',   'Pay de queso con zarzamora',               65, CAT.BOCADILLOS),
  mk(152, 'Carlota',                      'Postre de carlota',                        65, CAT.BOCADILLOS),
  mk(153, 'Concha con Nata',              'Concha artesanal con nata',                60, CAT.BOCADILLOS),
  mk(154, 'Pastel de Chocolate',          'Pastel artesanal de chocolate',            80, CAT.BOCADILLOS),
  mk(155, 'Helado de Vainilla',           'Una bola de helado de vainilla',           60, CAT.BOCADILLOS),
  mk(156, 'Helado de Fresa',              'Una bola de helado de fresa',              60, CAT.BOCADILLOS),
  mk(157, 'Helado de Chocolate',          'Una bola de helado de chocolate',          60, CAT.BOCADILLOS),
  mk(158, 'Helado Limón con Chamoy',      'Helado de limón con chamoy',               70, CAT.BOCADILLOS),
  mk(159, 'Cuernito Jamón y Queso',       'Cuernito relleno de jamón y queso',        70, CAT.BOCADILLOS),
  mk(160, 'Sandwich Integral J y Q',      'Sandwich en pan integral',                 65, CAT.BOCADILLOS),
  mk(161, 'Sincronizadas',               'Sincronizadas de jamón y queso',           70, CAT.BOCADILLOS),
  mk(162, 'Molletes',                     'Molletes con frijol y queso',              85, CAT.BOCADILLOS),
  mk(163, 'Banderilla',                   'Banderilla dulce',                         45, CAT.BOCADILLOS),
  mk(164, 'Banderilla c/Queso',           'Banderilla con queso',                     60, CAT.BOCADILLOS),
])

const activeCategory    = ref('Todos')
const searchQuery       = ref('')
const showOnlyAvailable = ref(false)
const deleteConfirmId   = ref<number | null>(null)

const filterCategories = [
  'Todos', 'Café Caliente', 'Sin Café Caliente', 'Café + Alcohol',
  'Frío/Frappé Café', 'Frío/Frappé Sin Café',
  'Tés', 'Tisanas', 'Smoothies', 'Otras Bebidas',
  'Crepas Dulces', 'Crepas Saladas', 'Bocadillos y Postres',
]

const categoryEmoji: Record<string, string> = {
  'Café Caliente':        '☕',
  'Sin Café Caliente':    '🍵',
  'Café + Alcohol':       '🥃',
  'Frío/Frappé Café':     '🧊',
  'Frío/Frappé Sin Café': '🍦',
  'Tés':                  '🫖',
  'Tisanas':              '🌿',
  'Smoothies':            '🥤',
  'Otras Bebidas':        '💧',
  'Crepas Dulces':        '🥞',
  'Crepas Saladas':       '🧀',
  'Bocadillos y Postres': '🍰',
}

const filteredProducts = computed(() =>
  products.value.filter(p => {
    const matchesCat    = activeCategory.value === 'Todos' || p.category.name === activeCategory.value
    const matchesSearch = searchQuery.value === '' ||
      p.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.value.toLowerCase())
    const matchesAvail  = !showOnlyAvailable.value || p.isAvailable
    return matchesCat && matchesSearch && matchesAvail
  })
)

const totalCount     = computed(() => filteredProducts.value.length)
const availableCount = computed(() => filteredProducts.value.filter(p => p.isAvailable).length)

function displayPrice(price: Product['price']): string {
  if (typeof price === 'number') return `$${price}`
  if ('single' in price && price.single) return `$${price.single}`
  if ('ch' in price && 'gr' in price) return `$${price.ch} / $${price.gr}`
  return '—'
}

function openCreate() { router.push('/products/new') }
function openEdit(product: Product) { router.push(`/products/${product.id}/edit`) }
function toggleAvailability(product: Product) { product.isAvailable = !product.isAvailable }
function confirmDelete(id: number) { deleteConfirmId.value = id }
function deleteProduct() {
  if (deleteConfirmId.value === null) return
  products.value = products.value.filter(p => p.id !== deleteConfirmId.value)
  deleteConfirmId.value = null
}
</script>

<template>
  <div class="space-y-5">

    <!-- BARRA SUPERIOR -->
    <div class="flex flex-col sm:flex-row gap-3">
      <div class="relative flex-1">
        <span class="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 text-sm">🔍</span>
        <input
          v-model="searchQuery" type="text"
          placeholder="Buscar producto por nombre o descripción..."
          class="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent"
        />
      </div>
      <button
        class="flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-xl border transition-all"
        :class="showOnlyAvailable ? 'bg-green-500 text-white border-green-500 shadow-sm' : 'bg-white text-stone-600 border-stone-200 hover:border-orange-300'"
        @click="showOnlyAvailable = !showOnlyAvailable"
      >
        <span>{{ showOnlyAvailable ? '✅' : '👁' }}</span>
        <span class="hidden sm:inline">{{ showOnlyAvailable ? 'Disponibles' : 'Ver todos' }}</span>
      </button>
      <button
        class="flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-orange-500 hover:bg-orange-600 rounded-xl transition-colors shadow-sm shadow-orange-200"
        @click="openCreate"
      >
        <span>+</span> Nuevo producto
      </button>
    </div>

    <!-- CONTADORES -->
    <div class="flex items-center gap-2 text-sm text-stone-500">
      <span class="font-semibold text-stone-800">{{ totalCount }}</span> productos encontrados ·
      <span class="text-green-600 font-semibold">{{ availableCount }}</span> disponibles
    </div>

    <!-- FILTROS -->
    <div class="flex flex-wrap gap-2">
      <button
        v-for="cat in filterCategories" :key="cat"
        class="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-xl transition-all duration-200"
        :class="activeCategory === cat
          ? 'bg-orange-500 text-white shadow-sm shadow-orange-200'
          : 'bg-white text-stone-600 border border-stone-200 hover:border-orange-300'"
        @click="activeCategory = cat"
      >
        <span v-if="cat !== 'Todos'">{{ categoryEmoji[cat] }}</span>
        {{ cat }}
      </button>
    </div>

    <!-- ESTADO VACÍO -->
    <div v-if="filteredProducts.length === 0" class="bg-white rounded-2xl p-12 text-center border border-stone-100 shadow-sm">
      <p class="text-4xl mb-3">🔍</p>
      <p class="text-stone-500 font-medium">No hay productos que coincidan</p>
      <p class="text-stone-400 text-sm mt-1">Intenta cambiar los filtros o la búsqueda</p>
    </div>

    <!-- TABLA -->
    <div v-else class="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full">
          <thead>
            <tr class="bg-stone-50 border-b border-stone-100">
              <th class="text-left text-xs font-semibold text-stone-400 uppercase tracking-wide px-6 py-3">Producto</th>
              <th class="text-left text-xs font-semibold text-stone-400 uppercase tracking-wide px-6 py-3 hidden md:table-cell">Categoría</th>
              <th class="text-left text-xs font-semibold text-stone-400 uppercase tracking-wide px-6 py-3">Precio</th>
              <th class="text-left text-xs font-semibold text-stone-400 uppercase tracking-wide px-6 py-3 hidden sm:table-cell">Estado</th>
              <th class="text-left text-xs font-semibold text-stone-400 uppercase tracking-wide px-6 py-3">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-stone-50">
            <tr v-for="product in filteredProducts" :key="product.id" class="hover:bg-orange-50/40 transition-colors">
              <td class="px-6 py-4">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 bg-orange-50 border border-orange-100">
                    {{ categoryEmoji[product.category.name] ?? '☕' }}
                  </div>
                  <div>
                    <div class="flex items-center gap-1.5">
                      <p class="text-sm font-semibold text-stone-800 leading-tight">{{ product.name }}</p>
                      <span v-if="product.badge" class="text-xs">{{ product.badge }}</span>
                    </div>
                    <p class="text-xs text-stone-400 mt-0.5 max-w-xs truncate">{{ product.description }}</p>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4 hidden md:table-cell">
                <span class="inline-flex items-center gap-1 text-xs font-medium text-stone-600 bg-stone-100 px-2.5 py-1 rounded-full">
                  {{ categoryEmoji[product.category.name] }} {{ product.category.name }}
                </span>
              </td>
              <td class="px-6 py-4">
                <div>
                  <p class="text-sm font-bold text-stone-800">{{ displayPrice(product.price) }}</p>
                  <p v-if="typeof product.price !== 'number' && 'ch' in product.price" class="text-xs text-stone-400 mt-0.5">CH / GR</p>
                </div>
              </td>
              <td class="px-6 py-4 hidden sm:table-cell">
                <div
                  class="flex items-center gap-2 w-fit px-3 py-1.5 rounded-xl cursor-pointer transition-all select-none"
                  :class="product.isAvailable ? 'bg-green-100 hover:bg-green-200' : 'bg-stone-100 hover:bg-stone-200'"
                  @click="toggleAvailability(product)"
                >
                  <span class="w-2 h-2 rounded-full" :class="product.isAvailable ? 'bg-green-500' : 'bg-stone-400'"></span>
                  <span class="text-xs font-semibold" :class="product.isAvailable ? 'text-green-700' : 'text-stone-500'">
                    {{ product.isAvailable ? 'Disponible' : 'No disponible' }}
                  </span>
                </div>
              </td>
              <td class="px-6 py-4">
                <div class="flex items-center gap-2">
                  <button class="px-3 py-1.5 text-xs font-semibold text-orange-600 border border-orange-200 hover:bg-orange-50 rounded-lg transition-colors" @click="openEdit(product)">Editar</button>
                  <button class="px-3 py-1.5 text-xs font-semibold text-red-500 border border-red-200 hover:bg-red-50 rounded-lg transition-colors" @click="confirmDelete(product.id)">✕</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- MODAL ELIMINAR -->
    <Teleport to="body">
      <Transition name="fade">
        <div v-if="deleteConfirmId !== null" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" @click.self="deleteConfirmId = null">
          <div class="bg-white rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden">
            <div class="px-6 py-5 text-center">
              <div class="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center text-2xl mx-auto mb-4">⚠️</div>
              <h3 class="font-bold text-stone-800 text-lg mb-1">¿Eliminar producto?</h3>
              <p class="text-sm text-stone-500">{{ products.find(p => p.id === deleteConfirmId)?.name }}</p>
              <p class="text-xs text-stone-400 mt-1">Esta acción no se puede deshacer</p>
            </div>
            <div class="flex gap-3 px-6 pb-6">
              <button class="flex-1 py-3 text-sm font-semibold text-stone-600 bg-stone-100 hover:bg-stone-200 rounded-xl transition-colors" @click="deleteConfirmId = null">Cancelar</button>
              <button class="flex-1 py-3 text-sm font-bold text-white bg-red-500 hover:bg-red-600 rounded-xl transition-colors" @click="deleteProduct">Eliminar</button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

  </div>
</template>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>