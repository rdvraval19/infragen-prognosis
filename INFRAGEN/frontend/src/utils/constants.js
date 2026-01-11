// Resource type configurations
export const RESOURCE_TYPES = {
  vpc: {
    label: 'VPC',
    color: '#10b981',
    description: 'Virtual Private Cloud'
  },
  subnet: {
    label: 'Subnet',
    color: '#8b5cf6',
    description: 'Network Subnet'
  },
  ec2: {
    label: 'EC2',
    color: '#f59e0b',
    description: 'EC2 Instance'
  },
  rds: {
    label: 'RDS',
    color: '#ef4444',
    description: 'RDS Database'
  },
  load_balancer: {
    label: 'Load Balancer',
    color: '#3b82f6',
    description: 'Application Load Balancer'
  }
};

// Sample infrastructure descriptions
export const SAMPLE_INPUTS = [
  "Create VPC with public EC2 instance and private RDS database",
  "Build VPC with two subnets and EC2 in public subnet",
  "Create VPC with public EC2 and private encrypted RDS database",
  "Setup VPC with load balancer, EC2 instances, and RDS database"
];

// Security severity levels
export const SEVERITY_LEVELS = {
  high: {
    bgColor: 'bg-red-900/20',
    borderColor: 'border-red-500',
    textColor: 'text-red-400',
    badgeColor: 'bg-red-500'
  },
  medium: {
    bgColor: 'bg-yellow-900/20',
    borderColor: 'border-yellow-500',
    textColor: 'text-yellow-400',
    badgeColor: 'bg-yellow-500'
  },
  low: {
    bgColor: 'bg-blue-900/20',
    borderColor: 'border-blue-500',
    textColor: 'text-blue-400',
    badgeColor: 'bg-blue-500'
  }
};