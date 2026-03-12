import {
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
} from 'class-validator';

export function Match(
  property: string,
  validationOptions?: ValidationOptions,
): PropertyDecorator {
  return function (object: object, propertyName: string): void {
    registerDecorator({
      name: 'Match',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [property],
      validator: {
        validate(value: unknown, args: ValidationArguments): boolean {
          const [relatedPropertyName] = args.constraints as [string];

          if (
            typeof args.object === 'object' &&
            args.object !== null &&
            relatedPropertyName in args.object
          ) {
            const relatedValue = (args.object as Record<string, unknown>)[
              relatedPropertyName
            ];

            return value === relatedValue;
          }

          return false;
        },
      },
    });
  };
}
